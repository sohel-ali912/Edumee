import { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { useParams } from 'react-router-dom';
import { assets } from '../../assets/assets';
import humanizeDuration from 'humanize-duration';
import YouTube from 'react-youtube';
import Footer from '../../components/student/Footer';
import Rating from '../../components/student/Rating';
import Loading from '../../components/student/Loading';

const Player = () => {
  const { courseId } = useParams();
  const {
    enrolledCourses,
    allCourses,
    calculateChapterTime,
    extractYouTubeId,
    completedLectures,
    toggleLectureComplete,
    userRatings,
    rateCourse,
  } = useContext(AppContext);

  const [openSections, setOpenSections] = useState({ 0: true });
  const [playerData, setPlayerData] = useState(null);

  const courseData =
    enrolledCourses.find((course) => course._id === courseId) ||
    allCourses.find((course) => course._id === courseId);

  const toggleSection = (index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (!courseData) {
    return <Loading />;
  }

  const courseCompletedIds = completedLectures[courseData._id] || [];
  const currentRating = userRatings[courseData._id] || 0;

  return (
    <>
      <div className='p-4 sm:p-10 flex flex-col-reverse md:grid md:grid-cols-2 gap-10 md:px-36 min-h-[75vh]'>
        {/* Left Column */}
        <div className='text-gray-800'>
          <h2 className='text-xl font-semibold'>Course Structure</h2>

          <div className='pt-5'>
            {courseData.courseContent.map((chapter, index) => (
              <div
                key={chapter.chapterId || index}
                className='border border-gray-300 bg-white mb-2 rounded'
              >
                <div
                  className='flex items-center justify-between px-4 py-3 cursor-pointer select-none'
                  onClick={() => toggleSection(index)}
                >
                  <div className='flex items-center gap-2'>
                    <img
                      className={`transform transition-transform ${
                        openSections[index] ? 'rotate-180' : ''
                      }`}
                      src={assets.down_arrow_icon}
                      alt='arrow icon'
                    />
                    <p className='font-medium md:text-base text-sm'>
                      {chapter.chapterTitle}
                    </p>
                  </div>
                  <p className='text-xs md:text-sm text-gray-600'>
                    {chapter.chapterContent.length} lectures -{' '}
                    {calculateChapterTime(chapter)}
                  </p>
                </div>

                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openSections[index] ? 'max-h-96' : 'max-h-0'
                  }`}
                >
                  <ul className='list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300'>
                    {chapter.chapterContent.map((lecture, i) => {
                      const isDone = courseCompletedIds.includes(lecture.lectureId);
                      return (
                        <li
                          key={lecture.lectureId || i}
                          className='flex items-start gap-2 py-1.5'
                        >
                          <img
                            src={isDone ? assets.blue_tick_icon : assets.play_icon}
                            alt='lecture status icon'
                            className='w-4 h-4 mt-1'
                          />
                          <div className='flex items-center justify-between w-full text-gray-800 text-xs md:text-sm'>
                            <p>{lecture.lectureTitle}</p>
                            <div className='flex gap-3 items-center shrink-0'>
                              {lecture.lectureUrl && (
                                <button
                                  type='button'
                                  onClick={() =>
                                    setPlayerData({
                                      ...lecture,
                                      chapter: index + 1,
                                      lecture: i + 1,
                                    })
                                  }
                                  className='text-blue-600 cursor-pointer hover:underline'
                                >
                                  Watch
                                </button>
                              )}
                              <p className='text-gray-500'>
                                {humanizeDuration(lecture.lectureDuration * 60 * 1000, {
                                  units: ['h', 'm'],
                                })}
                              </p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className='flex items-center gap-3 py-3 mt-10'>
            <h1 className='text-xl font-bold'>Rate this Course:</h1>
            <Rating
              initialRating={currentRating}
              onRate={(value) => rateCourse(courseData._id, value)}
            />
          </div>
        </div>

        {/* Right Column */}
        <div className='md:mt-10'>
          {playerData ? (
            <div>
              <YouTube
                videoId={extractYouTubeId(playerData.lectureUrl)}
                iframeClassName='w-full aspect-video rounded'
              />
              <div className='flex justify-between items-center mt-3 gap-4'>
                <p className='text-gray-800 font-medium'>
                  {playerData.chapter}.{playerData.lecture} {playerData.lectureTitle}
                </p>
                <button
                  type='button'
                  onClick={() =>
                    toggleLectureComplete(courseData._id, playerData.lectureId)
                  }
                  className='text-blue-600 font-medium cursor-pointer shrink-0'
                >
                  {courseCompletedIds.includes(playerData.lectureId)
                    ? 'Completed'
                    : 'Mark Complete'}
                </button>
              </div>
            </div>
          ) : (
            <div className='relative'>
              <img
                src={courseData.courseThumbnail}
                alt={courseData.courseTitle}
                className='w-full aspect-video object-cover rounded'
              />
              <p className='text-sm text-gray-500 mt-2'>
                Select a lecture from the course structure to start watching.
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Player;
