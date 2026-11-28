import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { Line } from 'rc-progress';
import Footer from '../../components/student/Footer';

const MyEnrollments = () => {
  const {
    enrolledCourses,
    calculateCourseDuration,
    calculateNoOfLectures,
    completedLectures,
    navigate,
  } = useContext(AppContext);

  return (
    <>
      <div className='md:px-36 px-8 pt-10 min-h-[70vh]'>
        <h1 className='text-2xl font-semibold text-gray-800'>My Enrollments</h1>

        {enrolledCourses.length === 0 ? (
          <div className='mt-10 text-center py-16 border border-gray-200 rounded-lg'>
            <p className='text-gray-500 mb-4'>You have not enrolled in any courses yet.</p>
            <button
              onClick={() => navigate('/course-list')}
              className='bg-blue-600 text-white px-6 py-2.5 rounded cursor-pointer'
            >
              Explore Courses
            </button>
          </div>
        ) : (
          <div className='overflow-x-auto mt-10'>
            <table className='md:table-auto table-fixed w-full border border-gray-500/20'>
              <thead className='text-gray-900 border-b border-gray-500/20 text-sm text-left max-sm:hidden'>
                <tr>
                  <th className='px-4 py-3 font-semibold truncate'>Course</th>
                  <th className='px-4 py-3 font-semibold truncate'>Duration</th>
                  <th className='px-4 py-3 font-semibold truncate'>Completed</th>
                  <th className='px-4 py-3 font-semibold truncate'>Status</th>
                </tr>
              </thead>
              <tbody className='text-gray-700'>
                {enrolledCourses.map((course) => {
                  const totalLectures = calculateNoOfLectures(course);
                  const lecturesCompleted = (completedLectures[course._id] || []).length;
                  const percent =
                    totalLectures > 0 ? (lecturesCompleted * 100) / totalLectures : 0;
                  const isCompleted =
                    totalLectures > 0 && lecturesCompleted === totalLectures;

                  return (
                    <tr
                      key={course._id}
                      className='border-b border-gray-500/20'
                    >
                      <td className='md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3'>
                        <img
                          src={course.courseThumbnail}
                          alt={course.courseTitle}
                          className='w-14 sm:w-24 md:w-28 aspect-video object-cover rounded'
                        />
                        <div className='flex-1 min-w-0'>
                          <p className='mb-1 max-sm:text-sm font-medium truncate'>
                            {course.courseTitle}
                          </p>
                          <Line
                            strokeWidth={2}
                            percent={percent}
                            strokeColor='#2563EB'
                            className='bg-gray-300 rounded-full'
                          />
                        </div>
                      </td>

                      <td className='px-4 py-3 max-sm:hidden'>
                        {calculateCourseDuration(course)}
                      </td>

                      <td className='px-4 py-3 max-sm:hidden'>
                        {lecturesCompleted} / {totalLectures}{' '}
                        <span className='text-gray-500'>Lectures</span>
                      </td>

                      <td className='px-4 py-3 max-sm:text-right'>
                        <button
                          onClick={() => {
                            navigate('/player/' + course._id);
                            window.scrollTo(0, 0);
                          }}
                          className={`px-3 sm:px-5 py-1.5 sm:py-2 text-white max-sm:text-xs rounded cursor-pointer ${
                            isCompleted ? 'bg-emerald-600' : 'bg-blue-600'
                          }`}
                        >
                          {isCompleted ? 'Completed' : 'On Going'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default MyEnrollments;
