function Card({ name, img, onClick }) {
  return (
    <div 
        className="flex flex-col items-center bg-blue-100 hover:bg-blue-200 cursor-pointer rounded-xl shadow-md w-64 h-full p-4 gap-4"
        onClick={onClick}
    >
      <h2
        className="font-bold text-center text-base leading-tight mb-2 line-clamp-2 min-h-[2.5em]"
        title={name}
      >
        {name}
      </h2>
      <div className="w-full h-36 flex items-center justify-center overflow-hidden rounded-xl bg-white">
        <img
          src={img}
          alt="flag"
          className="object-cover w-full h-full"
        />
      </div>
    </div>
  );
}

export default Card;