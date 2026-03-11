import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";

export default function BookForm() {

    const [isEdit, setIsEdit] = useState(false)

    const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {

    const {title,author,date,genre} = data

    const formData = new FormData();
    formData.append("image", data.image[0])
    formData.append("title", title)
    formData.append("author", author)
    formData.append("date", date)
    formData.append("genre", genre)

    console.log(formData);
  };

  const hoy = new Date();
  const fechaMaxima = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
    .toISOString()
    .split('T')[0];

  return (
    <div className="min-h-screen">
      <form
        className=" shadow-2xl shadow-gray-300 w-6/12 m-auto border-2 border-gray-100 mt-10 px-5 py-5"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className=" ">
          <button
            onClick={() => navigate(-1)}
            className="  bg-blue-500 hover:bg-blue-700 text-white py-1.5 px-4 rounded-md"
          >
            Back
          </button>
          <h1 className=" font-bold text-3xl text-center">Create New Book</h1>

          <div className=" flex flex-col px-3">
            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="title" className="">
                Title<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.title && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                name="title"
                type="text"
                placeholder="Title"
                id="title"
                {...register("title", { required: true })}
              />
              {errors.title && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Title is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="author">
                Author<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.author && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                name="author"
                type="text"
                placeholder="Author"
                id="author"
                {...register("author", { required: true })}
              />
              {errors.author && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Author is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="date">
                Published Date<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.date && "border-red-500 text-red-400 focus:outline-none"}`}
                name="date"
                type="date"
                id="date"
                max={fechaMaxima}
                {...register("date", { required: true })}
              />
              {errors.date && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Date is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="genre">
                Genre<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.genre && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                placeholder="Genre"
                name="genre"
                type="text"
                id="genre"
                {...register("genre", { required: true })}
              />
              {errors.genre && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Genre is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="image">
                Cover Image<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.image && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                placeholder="Genre"
                name="image"
                type="file"
                id="image"
                accept="image/png, image/jpeg, image/jpg"
                {...register("image", { required: true })}
              />
              {errors.image && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Cover image is required
                </p>
              )}
            </div>

            <input
              type="submit"
              value={`Add Book`}
              className=" bg-blue-500 hover:bg-blue-700 cursor-pointer text-white px-2 py-2 w-full"
            />
          </div>
        </div>
      </form>
    </div>
  );
}

// Si esta presente el id display edit
// Si no hay id display create new book
