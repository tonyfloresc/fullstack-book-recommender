import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import axios from "axios";
 
const API_URL = import.meta.env.VITE_API_URL;
const BACKEND_ORIGIN = API_URL?.replace(/\/api$/, "") || "http://localhost:8080";
 
function normalizeDateForInput(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
 
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
 
  return parsed.toISOString().split("T")[0];
}
 
function buildImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${BACKEND_ORIGIN}${path}`;
}
 
function getAuthConfig() {
  const token = localStorage.getItem("AUTH_TOKEN");
 
  if (!token) return {};
 
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}
 
export default function BookForm() {
  const [isEdit, setIsEdit] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [currentImage, setCurrentImage] = useState("");
  const [loadingBook, setLoadingBook] = useState(false);
 
  const navigate = useNavigate();
  const params = useParams();
 
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      author: "",
      publishedDate: "",
      genre: "",
      description: "",
      image: null,
    },
  });
 
  const watchedImage = watch("image");
 
  useEffect(() => {
    const editMode = Boolean(params.id);
    setIsEdit(editMode);
 
    const loadBook = async () => {
      if (!editMode) return;
 
      try {
        setLoadingBook(true);
 
        const response = await axios.get(`${API_URL}/books/${params.id}`);
        const book = response.data;
 
        reset({
          title: book.title || "",
          author: book.author || "",
          publishedDate: normalizeDateForInput(book.publishedDate),
          genre: book.genre || "",
          description: book.description || "",
          image: null,
        });
 
        setCurrentImage(buildImageUrl(book.coverImage));
      } catch (error) {
        console.error("Error loading book:", error);
      } finally {
        setLoadingBook(false);
      }
    };
 
    loadBook();
  }, [params.id, reset]);
 
  useEffect(() => {
    if (watchedImage && watchedImage.length > 0) {
      const file = watchedImage[0];
      const previewUrl = URL.createObjectURL(file);
      setCurrentImage(previewUrl);
 
      return () => URL.revokeObjectURL(previewUrl);
    }
  }, [watchedImage]);
 
  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("author", data.author);
      formData.append("publishedDate", data.publishedDate);
      formData.append("genre", data.genre);
      formData.append("description", data.description);
 
      if (data.image && data.image.length > 0) {
        formData.append("coverImage", data.image[0]);
      }
 
      if (isEdit) {
        await axios.put(`${API_URL}/books/${params.id}`, formData, getAuthConfig());
        setDialogMessage("Book updated successfully!");
      } else {
        await axios.post(`${API_URL}/books`, formData, getAuthConfig());
        setDialogMessage("Book added successfully!");
      }
 
      setIsOpen(true);
    } catch (error) {
      console.error(isEdit ? "Error updating book:" : "Error creating book:", error);
    }
  };
 
  const handleCloseDialog = () => {
    setIsOpen(false);
    navigate("/viewbook");
  };
 
  const today = new Date();
  const maxDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
 
  if (loadingBook) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl font-semibold text-slate-700">Loading book data...</p>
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
 
          <h1 className="font-bold text-3xl text-center">
            {isEdit ? "Edit book" : "Create New Book"}
          </h1>
 
          <div className="flex flex-col px-3">
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="title">
                Title<span className="text-red-600">*</span>
              </label>
 
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.title ? "border-red-500 placeholder:text-red-400 focus:outline-none" : ""
                }`}
                type="text"
                placeholder="Title"
                id="title"
                {...register("title", { required: "Title is required" })}
              />
 
              {errors.title && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.title.message}
                </p>
              )}
            </div>
 
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="author">
                Author<span className="text-red-600">*</span>
              </label>
 
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.author ? "border-red-500 placeholder:text-red-400 focus:outline-none" : ""
                }`}
                type="text"
                placeholder="Author"
                id="author"
                {...register("author", { required: "Author is required" })}
              />
 
              {errors.author && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.author.message}
                </p>
              )}
            </div>
 
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="publishedDate">
                Published Date<span className="text-red-600">*</span>
              </label>
 
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.publishedDate ? "border-red-500 text-red-400 focus:outline-none" : ""
                }`}
                type="date"
                id="publishedDate"
                max={maxDate}
                {...register("publishedDate", {
                  required: "Published date is required",
                })}
              />
 
              {errors.publishedDate && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.publishedDate.message}
                </p>
              )}
            </div>
 
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="genre">
                Genre<span className="text-red-600">*</span>
              </label>
 
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.genre ? "border-red-500 placeholder:text-red-400 focus:outline-none" : ""
                }`}
                placeholder="Genre"
                type="text"
                id="genre"
                {...register("genre", { required: "Genre is required" })}
              />
 
              {errors.genre && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.genre.message}
                </p>
              )}
            </div>
 
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="description">
                Description<span className="text-red-600">*</span>
              </label>
 
              <textarea
                className={`border border-gray-300 py-1.5 rounded-md pl-2 min-h-32 ${
                  errors.description
                    ? "border-red-500 placeholder:text-red-400 focus:outline-none"
                    : ""
                }`}
                placeholder="Description"
                id="description"
                {...register("description", {
                  required: "Description is required",
                })}
              />
 
              {errors.description && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.description.message}
                </p>
              )}
            </div>
 
            <div className="flex flex-col gap-y-5 mb-5">
              <label htmlFor="image">
                Cover Image{!isEdit && <span className="text-red-600">*</span>}
              </label>
 
              <input
                className={`border border-gray-300 py-1.5 rounded-md pl-2 ${
                  errors.image ? "border-red-500 placeholder:text-red-400 focus:outline-none" : ""
                }`}
                type="file"
                id="image"
                accept="image/png, image/jpeg, image/jpg"
                {...register("image", {
                  validate: (value) => {
                    if (!isEdit && (!value || value.length === 0)) {
                      return "Cover image is required";
                    }
                    return true;
                  },
                })}
              />
 
              {errors.image && (
                <p className="border-l-2 border-l-red-400 pl-2 text-red-400">
                  {errors.image.message}
                </p>
              )}
 
              {currentImage && (
                <div className="flex flex-col items-center gap-3 mt-2">
                  <p className="text-sm text-slate-500">
                    {isEdit ? "Current / selected cover" : "Selected cover"}
                  </p>
                  <img
                    src={currentImage}
                    alt="Book cover preview"
                    className="h-56 w-auto rounded-lg border border-gray-200 object-cover"
                  />
                </div>
              )}
            </div>
 
            <input
              type="submit"
              value={isSubmitting ? "Saving..." : isEdit ? "Update Book" : "Add Book"}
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