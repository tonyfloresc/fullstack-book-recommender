import { useEffect, useState } from "react";

import { useForm } from "react-hook-form";

import { useNavigate, useParams } from "react-router-dom";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

import {
  createLibrary,
  getLibraryById,
  updateLibrary,
} from "../conecctions/api";

export default function LibraryForm() {
  const [isEdit, setIsEdit] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const navigate = useNavigate();
  const param = useParams();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      library: "",
      street: "",
      state: "",
      code: "",
    },
  });

  const splitAddress = (address = "") => {
    const parts = address.split(",").map((part) => part.trim());

    if (parts.length >= 3) {
      return {
        street: parts[0] || "",
        state: parts[1] || "",
        code: parts.slice(2).join(", ") || "",
      };
    }

    return {
      street: address || "",
      state: "",
      code: "",
    };
  };

  const buildPayload = (data) => {
    const addressParts = [data.street, data.state, data.code]
      .filter((value) => value && value.trim() !== "")
      .map((value) => value.trim());

    return {
      name: data.library.trim(),
      address: addressParts.join(", "),
    };
  };

  useEffect(() => {
    const verify = () => {
      param.id ? setIsEdit(true) : setIsEdit(false);
    };

    verify();
  }, [param.id]);

  useEffect(() => {
    const loadLibrary = async () => {
      if (!param.id) return;

      try {
        setLoadingLibrary(true);

        const library = await getLibraryById(param.id);
        const parsedAddress = splitAddress(library.address);

        reset({
          library: library.name || "",
          street: parsedAddress.street,
          state: parsedAddress.state,
          code: parsedAddress.code,
        });
      } catch (error) {
        console.log("Error loading library:", error);
      } finally {
        setLoadingLibrary(false);
      }
    };

    loadLibrary();
  }, [param.id, reset]);

  const onSubmit = async (data) => {
    const payload = buildPayload(data);

    try {
      if (isEdit) {
        await updateLibrary(param.id, payload);
        setDialogMessage("Library updated successfully!");
      } else {
        await createLibrary(payload);
        setDialogMessage("Library added successfully!");
      }

      setIsOpen(true);
    } catch (error) {
      console.log("Error saving library:", error);
      console.log("Backend response:", error.response?.data);
    }
  };

  const handleCloseDialog = () => {
    setIsOpen(false);
    navigate("/library");
  };

  if (loadingLibrary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl font-semibold text-slate-700">
          Loading library data...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <form
        className="shadow-2xl shadow-gray-300 w-6/12 m-auto border-2 border-gray-100 mt-10 px-5 py-5 bg-white"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-blue-500 hover:bg-blue-700 text-white py-1.5 px-4 rounded-md"
          >
            Back
          </button>

          <h1 className="font-bold text-3xl text-center my-5">
            {isEdit ? "Edit Library" : "Create New Library"}
          </h1>

          <div className="flex flex-col px-3">
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="library">
                Library Name
                <span className="text-red-600">*</span>
              </label>

              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.library
                    ? "border-red-500 placeholder:text-red-400 focus:outline-none"
                    : ""
                }`}
                type="text"
                placeholder="Library"
                id="library"
                {...register("library", {
                  required: "Library name is required",
                })}
              />

              {errors.library && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.library.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="street">
                Street
                <span className="text-red-600">*</span>
              </label>

              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.street
                    ? "border-red-500 placeholder:text-red-400 focus:outline-none"
                    : ""
                }`}
                type="text"
                placeholder="Street"
                id="street"
                {...register("street", {
                  required: "Street is required",
                })}
              />

              {errors.street && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.street.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="state">
                State
                <span className="text-red-600">*</span>
              </label>

              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.state
                    ? "border-red-500 placeholder:text-red-400 focus:outline-none"
                    : ""
                }`}
                type="text"
                placeholder="State"
                id="state"
                {...register("state", {
                  required: "State is required",
                })}
              />

              {errors.state && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="code">
                Zip code
                <span className="text-red-600">*</span>
              </label>

              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.code
                    ? "border-red-500 placeholder:text-red-400 focus:outline-none"
                    : ""
                }`}
                type="text"
                placeholder="Zip Code"
                id="code"
                {...register("code", {
                  required: "Zip code is required",
                })}
              />

              {errors.code && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.code.message}
                </p>
              )}
            </div>

            <input
              type="submit"
              value={
                isSubmitting
                  ? "Saving..."
                  : isEdit
                  ? "Update Library"
                  : "Add Library"
              }
              disabled={isSubmitting}
              className="bg-blue-500 hover:bg-blue-700 disabled:bg-blue-300 cursor-pointer text-white px-2 py-2 w-full rounded-md"
            />
          </div>
        </div>
      </form>

      <Dialog open={isOpen} onClose={handleCloseDialog} className="relative z-50">
        <div className="fixed inset-0 bg-black/50">
          <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
            <DialogPanel className="max-w-lg space-y-4 border-2 border-gray-100 shadow-2xl bg-white py-7 px-12 rounded-2xl">
              <DialogTitle>{dialogMessage}</DialogTitle>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleCloseDialog}
                  className="bg-blue-600 text-white hover:bg-blue-800 cursor-pointer px-8 py-2 rounded-xl"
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