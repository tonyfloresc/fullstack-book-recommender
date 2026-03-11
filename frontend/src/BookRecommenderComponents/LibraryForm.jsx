import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {  useNavigate, useParams } from "react-router";

// import {
//   Description,
//   Dialog,
//   DialogPanel,
//   DialogTitle,
// } from "@headlessui/react";

export default function LibraryForm() {
  const [isEdit, setIsEdit] = useState(false);
//   let [isOpen, setIsOpen] = useState(false);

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

    // Connection 
    
    console.log(data)

    // setIsOpen(true);
  };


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
          <h1 className=" font-bold text-3xl text-center my-5">
            {isEdit ? "Edit Library" : "Create New Library"}
          </h1>

          <div className=" flex flex-col px-3">
            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="library" className="">
                Library Name<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.library && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                name="library"
                type="text"
                placeholder="Library"
                id="library"
                {...register("library", { required: true })}
              />
              {errors.library && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Library is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="street">
                Street<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.street && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                name="street"
                type="text"
                placeholder="Street"
                id="street"
                {...register("street", { required: true })}
              />
              {errors.street && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Street is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="state">
                State<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.state && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                name="state"
                type="text"
                placeholder="State"
                id="state"
                {...register("state", { required: true })}
              />
              {errors.state && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  State is required
                </p>
              )}
            </div>

            <div className=" flex flex-col gap-y-5 mb-5">
              <label htmlFor="code">
                Zip code<span className=" text-red-600">*</span>
              </label>
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${errors.code && "border-red-500 placeholder:text-red-400 focus:outline-none"}`}
                name="code"
                type="number"
                placeholder="Zip Code"
                id="code"
                {...register("code", { required: true })}
              />
              {errors.code && (
                <p className=" border-l-2 border-l-red-400 pl-2 text-red-400">
                  Zip Code is required
                </p>
              )}
            </div>

            <input
              type="submit"
              value={`${isEdit ? "Update Library" : "Add Library"}`}
              className=" bg-blue-500 hover:bg-blue-700 cursor-pointer text-white px-2 py-2 w-full rounded-md"
            />
          </div>
        </div>
      </form>
{/* 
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
      </Dialog> */}
    </div>
  );
}

