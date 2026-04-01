function App() {
  async function handleForm(formData: FormData) {
    try {
      const file = formData.get("file") as File;

      if (!file || !(file.type === "image/png"))
        throw new Error("Imgae not png");

      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>) => {
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          const context = canvas.getContext("2d");
          context?.drawImage(image, 0, 0);

          canvas.toBlob(
            (blob) => {
              if (!blob) throw new Error("no blob");
              const webpUrl = URL.createObjectURL(blob);
              console.log("WebP image URL:", webpUrl);

              const link = document.createElement("a");
              link.href = webpUrl;
              link.download = `${file.name.split(".")[0]}.webp`;
              link.textContent = "Download WebP Image";
              document.body.appendChild(link);
            },
            "image/webp", // type
            0.8, // optional quality (0 to 1)
          );
        };
        if (!event?.target?.result)
          throw new Error("event target result undeifned");
        image.src = event.target.result as string;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
    }
  }
  return (
    <main>
      <h1>Image Convert</h1>

      <form action={handleForm}>
        {/* select file: PNG, WebP, SVG (lose scalibility), JPEG, GIF (lose animation), BMP */}
        {/*  some may not be supported  TIFF, HEIC, AVIF */}
        <input type="file" name="file" />
        {/* convert to webp */}
        <button type="submit">Convert</button>
      </form>
    </main>
  );
}

export default App;
