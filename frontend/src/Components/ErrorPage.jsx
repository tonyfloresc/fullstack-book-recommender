


export default function ErrorPage() {
  return (
    <main className=" w-8/12 m-auto">
        <div className=" flex flex-col items-center mt-10">
            <div>
                <h1 className=" text-pink-950 font-bold text-6xl text-center">Oops! Something Went Wrong</h1>
            </div>
            <div className=" mt-10">
                <p className=" text-2xl">Please try again later</p>
            </div>

            <div className=" flex justify-center mt-5">
                <img
                    src="../public/warning.png" 
                    alt="Alert" 
                    className=" h-3/6 w-5/6"
                />
            </div>
        </div>
    </main>
  )
}
