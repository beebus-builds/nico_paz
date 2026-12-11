const SHADOWS = ['shadow-[8px_8px_0_#75aadb]', 'shadow-[8px_8px_0_#f6b40e]', 'shadow-[8px_8px_0_#75aadb]'];

export default function PhotoGallery({ images }) {
  return (
    <figure className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {images.map((image, i) => (
        <div key={image.src}>
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            className={`w-full h-96 object-cover object-top border-2 border-black ${SHADOWS[i % SHADOWS.length]}`}
          />
          <figcaption className="mt-3 text-[11px] text-gray-400">{image.caption}</figcaption>
        </div>
      ))}
    </figure>
  );
}
