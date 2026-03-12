import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";

import {
  Description,
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { createBook } from "../conecctions/api";

export default function BookForm() {
  const [isEdit, setIsEdit] = useState(false);
  let [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();

  const param = useParams();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const verify = async () => {
      param.id ? setIsEdit(true) : setIsEdit(false);
    };
    verify();
  }, []);

  const onSubmit = async (data) => {
    const { title, author, date, genre, description } = data;

    const formData = new FormData();
    formData.append("image", data.image[0]);
    formData.append("title", title);
    formData.append("author", author);
    formData.append("date", date);
    formData.append("description", description);
    formData.append("genre", genre);

    const reponse = await createBook();
    console.log(reponse);

    setIsOpen(true);
  };

  const hoy = new Date();
  const fechaMaxima = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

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
          <h1 className=" font-bold text-3xl text-center">
            {isEdit ? "Edit book" : "Create New Book"}
          </h1>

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
              <label htmlFor="description">
                Description<span className=" text-red-600">*</span>
              </label>

              <textarea
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.description && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                placeholder="Description"
                name="description"
                type="text-area"
                id="description"
                {...register("description", { required: true })}
              >

              </textarea>
              
              {errors.description && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Description is required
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

              {isEdit && (
                <div className=" flex justify-center">
                  <img
                    src="../public/warning.png"
                    alt="Image1"
                    className="h-1/4 w-2/4"
                  />
                </div>
              )}
            </div>

            <input
              type="submit"
              value={`${isEdit ? "Update Book" : "Add Book"}`}
              className=" bg-blue-500 hover:bg-blue-700 cursor-pointer text-white px-2 py-2 w-full rounded-md"
            />
          </div>
        </div>
      </form>

      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-black/50">
          <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
            <DialogPanel className="max-w-lg space-y-4 border-2 border-gray-100 shadow-2xl bg-white py-7 px-12 rounded-2xl">
              <DialogTitle className="">
                {isEdit
                  ? "Book added successfully!"
                  : "Book updated successfully!"}
              </DialogTitle>

              <div className="flex justify-center">
                <button
                  onClick={() => setIsOpen(false)}
                  className=" bg-blue-600 text-white hover:bg-blue-800 cursor-pointer px-8 py-2 rounded-xl"
                >
                  Close
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

// Si esta presente el id display edit
// Si no hay id display create new book
