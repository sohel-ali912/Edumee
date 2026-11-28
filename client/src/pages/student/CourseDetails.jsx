import { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import Loading from '../../components/student/Loading';
import Footer from '../../components/student/Footer';
import { assets, dummyEducatorData } from '../../assets/assets';
import humanizeDuration from 'humanize-duration';
import YouTube from 'react-youtube';
import { useUser } from '@clerk/react';

const CourseDetails = () => {
  const { id } = useParams();
  const { user } = useUser();
  const {
    allCourses,
    currency,
    navigate,
    calculateRating,
    calculateChapterTime,
    calculateCourseDuration,
    calculateNoOfLectures,
    extractYouTubeId,
    enrolledCourses,
    enrollInCourse,
  } = useContext(AppContext);

  const [openSections, setOpenSections] = useState({ 0: true });
  const [playerData, setPlayerData] = useState(null);

  const courseData = allCourses?.find((course) => course._id === id);
  const isAlreadyEnrolled = enrolledCourses.some((course) => course._id === id);

  const toggleSection = (index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleEnroll = () => {
    if (!courseData) return;
    if (isAlreadyEnrolled) {
      navigate(`/player/${courseData._id}`);
      window.scrollTo(0, 0);
      return;
    }
    enrollInCourse(courseData, user);
  };

  if (!allCourses || allCourses.length === 0) {
    return <Loading />;
  }

  if (!courseData) {
    return (
      <div className='min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4'>
        <h2 className='text-2xl font-semibold text-gray-800'>Course not found</h2>
        <button
          onClick={() => navigate('/course-list')}
          className='bg-blue-600 text-white px-6 py-2.5 rounded cursor-pointer'
        >
          Browse Courses
        </button>
      </div>
    );
  }

  const rating = calculateRating(courseData);
  const educatorName =
    typeof courseData.educator === 'object'
      ? courseData.educator?.name
      : dummyEducatorData.name;
  const discountedPrice = (
    courseData.coursePrice -
    (courseData.discount * courseData.coursePrice) / 100
  ).toFixed(2);

  return (
    <>
      <div className='flex md:flex-row flex-col-reverse gap-10 relative items-start justify-between md:px-36 px-8 md:pt-24 pt-16 text-left'>
        <div className='absolute top-0 left-0 w-full section-height -z-1 bg-gradient-to-b from-cyan-100/70'></div>

        {/* Left Column */}
        <div className='max-w-xl z-10 text-gray-500'>
          <h1 className='md:text-4xl text-2xl font-semibold text-gray-800'>
            {courseData.courseTitle}
          </h1>
          <p
            className='pt-4 md:text-base text-sm'
            dangerouslySetInnerHTML={{
              __html: courseData.courseDescription.slice(0, 200),
            }}
          />

          {/* Review and ratings */}
          <div className='flex flex-wrap items-center gap-2 pt-3 pb-1 text-sm'>
            <p className='font-medium text-gray-800'>{rating}</p>
            <div className='flex'>
              {[...Array(5)].map((_, i) => (
                <img
                  className='w-3.5 h-3.5'
                  key={i}
                  src={i < Math.floor(rating) ? assets.star : assets.star_blank}
                  alt='star'
                />
              ))}
            </div>
            <p className='text-blue-600'>
              ({courseData.courseRatings.length}{' '}
              {courseData.courseRatings.length === 1 ? 'rating' : 'ratings'})
            </p>
            <p>
              {courseData.enrolledStudents.length}{' '}
              {courseData.enrolledStudents.length === 1 ? 'student' : 'students'}
            </p>
          </div>

          <p className='text-sm'>
            Course by <span className='text-blue-600 underline'>{educatorName}</span>
          </p>

          {/* Course Structure */}
          <div className='pt-8 text-gray-800'>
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
                      {chapter.chapterContent.map((lecture, i) => (
                        <li
                          key={lecture.lectureId || i}
                          className='flex items-start gap-2 py-1.5'
                        >
                          <img
                            src={assets.play_icon}
                            alt='play icon'
                            className='w-4 h-4 mt-1'
                          />
                          <div className='flex items-center justify-between w-full text-gray-800 text-xs md:text-sm'>
                            <p>{lecture.lectureTitle}</p>
                            <div className='flex gap-3 items-center shrink-0'>
                              {lecture.isPreviewFree && (
                                <button
                                  type='button'
                                  onClick={() =>
                                    setPlayerData({
                                      videoId: extractYouTubeId(lecture.lectureUrl),
                                    })
                                  }
                                  className='text-blue-600 cursor-pointer hover:underline'
                                >
                                  Preview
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
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Course Description */}
          <div className='py-12 text-sm md:text-base'>
            <h3 className='text-xl font-semibold text-gray-800'>
              Course Description
            </h3>
            <div
              className='pt-3 rich-text'
              dangerouslySetInnerHTML={{ __html: courseData.courseDescription }}
            />
          </div>
        </div>

        {/* Right Column */}
        <div className='max-w-[424px] w-full z-10 shadow-lg rounded-t md:rounded-lg overflow-hidden bg-white md:min-w-[380px]'>
          {playerData?.videoId ? (
            <div className='relative'>
              <YouTube
                videoId={playerData.videoId}
                opts={{ playerVars: { autoplay: 1 } }}
                iframeClassName='w-full aspect-video'
              />
              <button
                type='button'
                onClick={() => setPlayerData(null)}
                className='text-xs text-blue-600 underline px-4 pt-2 cursor-pointer'
              >
                Close Preview
              </button>
            </div>
          ) : (
            <img
              src={courseData.courseThumbnail}
              alt={courseData.courseTitle}
              className='w-full aspect-video object-cover'
            />
          )}

          <div className='p-5'>
            <div className='flex items-center gap-2'>
              <img
                className='w-3.5'
                src={assets.time_left_clock_icon}
                alt='time left clock icon'
              />
              <p className='text-red-500 text-sm'>
                <span className='font-medium'>5 days</span> left at this price!
              </p>
            </div>

            <div className='flex gap-3 items-center pt-2'>
              <p className='text-gray-800 md:text-4xl text-2xl font-semibold'>
                {currency}
                {discountedPrice}
              </p>
              <p className='md:text-lg text-gray-500 line-through'>
                {currency}
                {courseData.coursePrice}
              </p>
              <p className='md:text-lg text-gray-500'>{courseData.discount}% off</p>
            </div>

            <div className='flex items-center text-sm md:text-base gap-4 pt-4 text-gray-500'>
              <div className='flex items-center gap-1'>
                <img src={assets.star} alt='star icon' />
                <p>{rating}</p>
              </div>

              <div className='h-4 w-px bg-gray-500/40'></div>

              <div className='flex items-center gap-1'>
                <img src={assets.time_clock_icon} alt='clock icon' />
                <p>{calculateCourseDuration(courseData)}</p>
              </div>

              <div className='h-4 w-px bg-gray-500/40'></div>

              <div className='flex items-center gap-1'>
                <img src={assets.lesson_icon} alt='lesson icon' />
                <p>{calculateNoOfLectures(courseData)} lessons</p>
              </div>
            </div>

            <button
              type='button'
              onClick={handleEnroll}
              className='md:mt-6 mt-4 w-full py-3 rounded bg-blue-600 text-white font-medium cursor-pointer hover:bg-blue-700 transition-colors'
            >
              {isAlreadyEnrolled ? 'Go to Course Player' : 'Enroll Now'}
            </button>

            <div className='pt-6'>
              <p className='md:text-xl text-lg font-medium text-gray-800'>
                What&apos;s in the course?
              </p>
              <ul className='ml-4 pt-2 text-sm md:text-base list-disc text-gray-500 space-y-1'>
                <li>Lifetime access with free updates.</li>
                <li>Step-by-step, hands-on project guidance.</li>
                <li>Downloadable resources and source code.</li>
                <li>Quizzes to test your knowledge.</li>
                <li>Certificate of completion.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default CourseDetails;
