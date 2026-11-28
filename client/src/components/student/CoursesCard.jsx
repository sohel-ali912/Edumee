import { useContext } from 'react';
import { assets, dummyEducatorData } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import { Link } from 'react-router-dom';

const CoursesCard = ({ course }) => {
  const { currency, calculateRating } = useContext(AppContext);
  const rating = calculateRating(course);
  const educatorName =
    typeof course.educator === 'object'
      ? course.educator?.name
      : dummyEducatorData.name;

  return (
    <Link
      to={'/course/' + course._id}
      onClick={() => window.scrollTo(0, 0)}
      className='border border-gray-500/30 pb-6 overflow-hidden rounded-lg hover:shadow-md transition-shadow'
    >
      <img className='w-full aspect-video object-cover' src={course.courseThumbnail} alt={course.courseTitle} />
      <div className="p-3 text-left">
        <h3 className='text-base font-semibold text-gray-800'>{course.courseTitle}</h3>
        <p className='text-gray-500 text-sm'>{educatorName}</p>
        <div className="flex items-center space-x-2 my-1">
          <p className='text-sm font-medium text-gray-700'>{rating}</p>
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <img
                className='w-3.5 h-3.5'
                key={i}
                src={i < Math.floor(rating) ? assets.star : assets.star_blank}
                alt="star"
              />
            ))}
          </div>
          <p className='text-gray-500 text-sm'>({course.courseRatings.length})</p>
        </div>
        <p className='text-base font-semibold text-gray-800'>
          {currency}
          {(course.coursePrice - (course.discount * course.coursePrice) / 100).toFixed(2)}
        </p>
      </div>
    </Link>
  );
};

export default CoursesCard;
