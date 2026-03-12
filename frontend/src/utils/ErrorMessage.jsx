


export default function ErrorMessage({children}) {
  return (
    <div>
        <p className=" border-l-2 border-l-red-500 pl-2 text-red-400">
            {children}
        </p>
    </div>
  )
}
