import { useContext, useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import { assets, dummyEducatorData } from '../../assets/assets';
import { AppContext } from '../../context/AppContext';

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

const AddCourse = () => {
  const { addCourse, navigate } = useContext(AppContext);
  const quillRef = useRef(null);
  const editorRef = useRef(null);

  const [courseTitle, setCourseTitle] = useState('');
  const [coursePrice, setCoursePrice] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [image, setImage] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [currentChapterId, setCurrentChapterId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [lectureDetails, setLectureDetails] = useState({
    lectureTitle: '',
    lectureDuration: '',
    lectureUrl: '',
    isPreviewFree: false,
  });

  const handleChapter = (action, chapterId) => {
    if (action === 'add') {
      const title = prompt('Enter Chapter Name:');
      if (title && title.trim()) {
        const newChapter = {
          chapterId: createId(),
          chapterTitle: title.trim(),
          chapterContent: [],
          collapsed: false,
          chapterOrder:
            chapters.length > 0 ? chapters[chapters.length - 1].chapterOrder + 1 : 1,
        };
        setChapters((prev) => [...prev, newChapter]);
      }
    } else if (action === 'remove') {
      setChapters((prev) => prev.filter((chapter) => chapter.chapterId !== chapterId));
    } else if (action === 'toggle') {
      setChapters((prev) =>
        prev.map((chapter) =>
          chapter.chapterId === chapterId
            ? { ...chapter, collapsed: !chapter.collapsed }
            : chapter
        )
      );
    }
  };

  const handleLecture = (action, chapterId, lectureIndex) => {
    if (action === 'add') {
      setCurrentChapterId(chapterId);
      setShowPopup(true);
    } else if (action === 'remove') {
      setChapters((prev) =>
        prev.map((chapter) => {
          if (chapter.chapterId === chapterId) {
            const updatedContent = chapter.chapterContent.filter(
              (_, idx) => idx !== lectureIndex
            );
            return { ...chapter, chapterContent: updatedContent };
          }
          return chapter;
        })
      );
    }
  };

  const addLecture = () => {
    if (!lectureDetails.lectureTitle.trim()) return;
    setChapters((prev) =>
      prev.map((chapter) => {
        if (chapter.chapterId === currentChapterId) {
          const newLecture = {
            ...lectureDetails,
            lectureDuration: Number(lectureDetails.lectureDuration) || 0,
            lectureOrder:
              chapter.chapterContent.length > 0
                ? chapter.chapterContent[chapter.chapterContent.length - 1]
                    .lectureOrder + 1
                : 1,
            lectureId: createId(),
          };
          return {
            ...chapter,
            chapterContent: [...chapter.chapterContent, newLecture],
          };
        }
        return chapter;
      })
    );
    setShowPopup(false);
    setLectureDetails({
      lectureTitle: '',
      lectureDuration: '',
      lectureUrl: '',
      isPreviewFree: false,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const descriptionHtml = quillRef.current
      ? quillRef.current.root.innerHTML
      : '<p>Course description</p>';

    const newCourse = {
      _id: createId(),
      courseTitle: courseTitle.trim(),
      courseDescription: descriptionHtml,
      coursePrice: Number(coursePrice) || 0,
      isPublished: true,
      discount: Number(discount) || 0,
      courseContent: chapters.map((chapter) => ({
        chapterId: chapter.chapterId,
        chapterTitle: chapter.chapterTitle,
        chapterContent: chapter.chapterContent,
        chapterOrder: chapter.chapterOrder,
      })),
      educator: dummyEducatorData._id,
      enrolledStudents: [],
      courseRatings: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      courseThumbnail: image
        ? URL.createObjectURL(image)
        : assets.course_1_thumbnail,
    };

    addCourse(newCourse);
    setCourseTitle('');
    setCoursePrice(0);
    setDiscount(0);
    setImage(null);
    setChapters([]);
    if (quillRef.current) {
      quillRef.current.root.innerHTML = '';
    }
    setSuccessMessage('Course added successfully!');
  };

  useEffect(() => {
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
      });
    }
  }, []);

  return (
    <div className='min-h-screen overflow-scroll flex flex-col items-start justify-between md:p-8 md:pb-0 p-4 pt-8 pb-0'>
      <form
        onSubmit={handleSubmit}
        className='flex flex-col gap-4 max-w-md w-full text-gray-500 pb-10'
      >
        <h1 className='text-xl font-semibold text-gray-800'>Add New Course</h1>

        {successMessage && (
          <div className='flex items-center justify-between bg-emerald-50 border border-emerald-300 text-emerald-700 px-3 py-2 rounded text-sm'>
            <span>{successMessage}</span>
            <button
              type='button'
              onClick={() => navigate('/educator/my-courses')}
              className='underline font-medium cursor-pointer'
            >
              View My Courses
            </button>
          </div>
        )}

        <div className='flex flex-col gap-1'>
          <p>Course Title</p>
          <input
            onChange={(e) => {
              setCourseTitle(e.target.value);
              setSuccessMessage('');
            }}
            value={courseTitle}
            type='text'
            placeholder='Type here'
            className='outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 text-gray-800'
            required
          />
        </div>

        <div className='flex flex-col gap-1'>
          <p>Course Description</p>
          <div ref={editorRef} className='bg-white'></div>
        </div>

        <div className='flex items-center justify-between flex-wrap gap-4'>
          <div className='flex flex-col gap-1'>
            <p>Course Price</p>
            <input
              onChange={(e) => setCoursePrice(e.target.value)}
              value={coursePrice}
              type='number'
              min='0'
              step='0.01'
              placeholder='0'
              className='outline-none md:py-2.5 py-2 w-28 px-3 rounded border border-gray-500/40 text-gray-800'
              required
            />
          </div>

          <div className='flex md:flex-row flex-col items-center gap-3'>
            <p>Course Thumbnail</p>
            <label htmlFor='thumbnailImage' className='flex items-center gap-3 cursor-pointer'>
              <img
                src={assets.file_upload_icon}
                alt='Upload'
                className='p-3 bg-blue-500 rounded'
              />
              <input
                type='file'
                id='thumbnailImage'
                onChange={(e) => setImage(e.target.files[0] || null)}
                accept='image/*'
                hidden
              />
              {image && (
                <img
                  className='max-h-10 rounded'
                  src={URL.createObjectURL(image)}
                  alt='Course preview'
                />
              )}
            </label>
          </div>
        </div>

        <div className='flex flex-col gap-1'>
          <p>Discount %</p>
          <input
            onChange={(e) => setDiscount(e.target.value)}
            value={discount}
            type='number'
            placeholder='0'
            min={0}
            max={100}
            className='outline-none md:py-2.5 py-2 w-28 px-3 rounded border border-gray-500/40 text-gray-800'
            required
          />
        </div>

        {/* Adding Chapters & Lectures */}
        <div>
          {chapters.map((chapter, chapterIndex) => (
            <div
              key={chapter.chapterId}
              className='bg-white border border-gray-300 rounded-lg mb-4'
            >
              <div className='flex justify-between items-center p-4 border-b border-gray-200'>
                <div className='flex items-center'>
                  <img
                    onClick={() => handleChapter('toggle', chapter.chapterId)}
                    src={assets.dropdown_icon}
                    width={14}
                    alt='toggle'
                    className={`mr-2 cursor-pointer transition-all ${
                      chapter.collapsed ? '-rotate-90' : ''
                    }`}
                  />
                  <span className='font-semibold text-gray-800'>
                    {chapterIndex + 1}. {chapter.chapterTitle}
                  </span>
                </div>
                <span className='text-gray-500 text-sm'>
                  {chapter.chapterContent.length} Lectures
                </span>
                <img
                  onClick={() => handleChapter('remove', chapter.chapterId)}
                  src={assets.cross_icon}
                  alt='remove'
                  className='cursor-pointer w-4 h-4'
                />
              </div>

              {!chapter.collapsed && (
                <div className='p-4'>
                  {chapter.chapterContent.map((lecture, lectureIndex) => (
                    <div
                      key={lecture.lectureId}
                      className='flex justify-between items-center mb-2 text-sm text-gray-700'
                    >
                      <span>
                        {lectureIndex + 1}. {lecture.lectureTitle} -{' '}
                        {lecture.lectureDuration} mins -{' '}
                        <a
                          href={lecture.lectureUrl}
                          target='_blank'
                          rel='noreferrer'
                          className='text-blue-500 underline'
                        >
                          Link
                        </a>{' '}
                        - {lecture.isPreviewFree ? 'Free Preview' : 'Paid'}
                      </span>
                      <img
                        src={assets.cross_icon}
                        alt='remove lecture'
                        onClick={() =>
                          handleLecture('remove', chapter.chapterId, lectureIndex)
                        }
                        className='cursor-pointer w-3.5 h-3.5'
                      />
                    </div>
                  ))}
                  <div
                    className='inline-flex bg-gray-100 p-2 rounded cursor-pointer mt-2 text-sm text-gray-700'
                    onClick={() => handleLecture('add', chapter.chapterId)}
                  >
                    + Add Lecture
                  </div>
                </div>
              )}
            </div>
          ))}

          <div
            className='flex justify-center items-center bg-blue-100 p-2 rounded-lg cursor-pointer text-blue-700 font-medium'
            onClick={() => handleChapter('add')}
          >
            + Add Chapter
          </div>

          {showPopup && (
            <div className='fixed inset-0 flex items-center justify-center bg-gray-800/50 z-50'>
              <div className='bg-white text-gray-700 p-4 rounded relative w-full max-w-80 shadow-xl'>
                <h2 className='text-lg font-semibold mb-4'>Add Lecture</h2>

                <div className='mb-2'>
                  <p className='text-sm'>Lecture Title</p>
                  <input
                    type='text'
                    className='mt-1 block w-full border border-gray-300 rounded py-1.5 px-2 outline-none'
                    value={lectureDetails.lectureTitle}
                    onChange={(e) =>
                      setLectureDetails({
                        ...lectureDetails,
                        lectureTitle: e.target.value,
                      })
                    }
                  />
                </div>

                <div className='mb-2'>
                  <p className='text-sm'>Duration (minutes)</p>
                  <input
                    type='number'
                    min='1'
                    className='mt-1 block w-full border border-gray-300 rounded py-1.5 px-2 outline-none'
                    value={lectureDetails.lectureDuration}
                    onChange={(e) =>
                      setLectureDetails({
                        ...lectureDetails,
                        lectureDuration: e.target.value,
                      })
                    }
                  />
                </div>

                <div className='mb-2'>
                  <p className='text-sm'>Lecture URL</p>
                  <input
                    type='text'
                    className='mt-1 block w-full border border-gray-300 rounded py-1.5 px-2 outline-none'
                    value={lectureDetails.lectureUrl}
                    onChange={(e) =>
                      setLectureDetails({
                        ...lectureDetails,
                        lectureUrl: e.target.value,
                      })
                    }
                  />
                </div>

                <div className='flex gap-2 my-4 items-center'>
                  <p className='text-sm'>Is Preview Free?</p>
                  <input
                    type='checkbox'
                    className='scale-125 cursor-pointer'
                    checked={lectureDetails.isPreviewFree}
                    onChange={(e) =>
                      setLectureDetails({
                        ...lectureDetails,
                        isPreviewFree: e.target.checked,
                      })
                    }
                  />
                </div>

                <button
                  type='button'
                  className='w-full bg-blue-500 text-white px-4 py-2 rounded cursor-pointer'
                  onClick={addLecture}
                >
                  Add
                </button>

                <img
                  onClick={() => setShowPopup(false)}
                  src={assets.cross_icon}
                  className='absolute top-4 right-4 w-4 cursor-pointer'
                  alt='close'
                />
              </div>
            </div>
          )}
        </div>

        <button
          type='submit'
          className='bg-black text-white w-max py-2.5 px-8 rounded my-4 cursor-pointer'
        >
          ADD
        </button>
      </form>
    </div>
  );
};

export default AddCourse;
