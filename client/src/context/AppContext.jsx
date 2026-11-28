import { createContext, useState } from "react";
import { dummyCourses, dummyEducatorData, dummyStudentEnrolled } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import humanizeDuration from "humanize-duration";

export const AppContext = createContext();

export const AppContextProvider = (props) => {
  const currency = import.meta.env.VITE_CURRENCY || "$";
  const navigate = useNavigate();

  const [allCourses, setAllCourses] = useState(dummyCourses);
  const [isEducator, setIsEducator] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState(() => dummyCourses.slice(0, 4));
  const [completedLectures, setCompletedLectures] = useState({});
  const [userRatings, setUserRatings] = useState({});
  const [enrolledStudentsLog, setEnrolledStudentsLog] = useState(dummyStudentEnrolled);

  // Calculate average rating of a course
  const calculateRating = (course) => {
    if (!course?.courseRatings || course.courseRatings.length === 0) {
      return 0;
    }
    let totalRating = 0;
    course.courseRatings.forEach((rating) => {
      totalRating += rating.rating;
    });
    return Number((totalRating / course.courseRatings.length).toFixed(1));
  };

  // Calculate total time of a chapter
  const calculateChapterTime = (chapter) => {
    let time = 0;
    chapter?.chapterContent?.forEach((lecture) => {
      time += lecture.lectureDuration || 0;
    });
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  // Calculate total course duration
  const calculateCourseDuration = (course) => {
    let time = 0;
    course?.courseContent?.forEach((chapter) => {
      chapter?.chapterContent?.forEach((lecture) => {
        time += lecture.lectureDuration || 0;
      });
    });
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  // Calculate total number of lectures in a course
  const calculateNoOfLectures = (course) => {
    let totalLectures = 0;
    course?.courseContent?.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) {
        totalLectures += chapter.chapterContent.length;
      }
    });
    return totalLectures;
  };

  // Extract YouTube video ID from common YouTube URL formats
  const extractYouTubeId = (url) => {
    if (!url) return "";
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : url.split("/").pop().split("?")[0];
  };

  // Enroll current user in a course
  const enrollInCourse = (course, user) => {
    if (!course) return;
    setEnrolledCourses((prev) => {
      if (prev.some((item) => item._id === course._id)) return prev;
      return [course, ...prev];
    });
    setEnrolledStudentsLog((prev) => [
      {
        student: {
          _id: user?.id || "local_student",
          name: user?.fullName || "Learner",
          imageUrl: user?.imageUrl || dummyEducatorData.imageUrl,
        },
        courseTitle: course.courseTitle,
        purchaseDate: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  // Toggle lecture completion status for a course
  const toggleLectureComplete = (courseId, lectureId) => {
    setCompletedLectures((prev) => {
      const existing = prev[courseId] || [];
      const isAlreadyDone = existing.includes(lectureId);
      const updated = isAlreadyDone
        ? existing.filter((id) => id !== lectureId)
        : [...existing, lectureId];
      return { ...prev, [courseId]: updated };
    });
  };

  // Rate a course
  const rateCourse = (courseId, rating) => {
    setUserRatings((prev) => ({ ...prev, [courseId]: rating }));
    setAllCourses((prev) =>
      prev.map((course) => {
        if (course._id !== courseId) return course;
        const otherRatings = course.courseRatings.filter((r) => r.userId !== "current_user");
        return {
          ...course,
          courseRatings: [...otherRatings, { userId: "current_user", rating }],
        };
      })
    );
  };

  // Add a newly created course from Educator panel
  const addCourse = (newCourse) => {
    setAllCourses((prev) => [newCourse, ...prev]);
  };

  const value = {
    currency,
    allCourses,
    navigate,
    calculateRating,
    calculateChapterTime,
    calculateCourseDuration,
    calculateNoOfLectures,
    extractYouTubeId,
    isEducator,
    setIsEducator,
    enrolledCourses,
    enrollInCourse,
    completedLectures,
    toggleLectureComplete,
    userRatings,
    rateCourse,
    addCourse,
    enrolledStudentsLog,
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};
