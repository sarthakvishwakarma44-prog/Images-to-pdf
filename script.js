const imageInput = document.getElementById("imageInput");
const selectButton = document.getElementById("selectButton");
const startButton = document.getElementById("startButton");
const removeButton = document.getElementById("removeButton");
const imageList = document.getElementById("imageList");
const message = document.getElementById("message");
const downloadArea = document.getElementById("downloadArea");
let selectedImages = [];
let pdfUrl = null;
selectButton.addEventListener("click", function () {
    imageInput.click();
});
imageInput.addEventListener("change", function () {
    const files = Array.from(imageInput.files);
    for (let file of files) {
        if (file.type.startsWith("image/")) {
            selectedImages.push(file);
        }
    }
    showImages();
    imageInput.value = "";
});
function showImages() {
    imageList.innerHTML = "";
    selectedImages.forEach(function (image, index) {
        const item = document.createElement("div");
        item.className = "image-item";
        const name = document.createElement("p");
        name.textContent = (index + 1) + ". " + image.name;
        const preview = document.createElement("img");
        preview.src = URL.createObjectURL(image);
        item.appendChild(name);
        item.appendChild(preview);
        imageList.appendChild(item);
    });
    message.textContent = selectedImages.length + " image(s) selected.";
}
async function imageToPngBytes(file) {
    const image = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, "image/png");
    });
    if (!blob) {
        throw new Error("Image conversion failed.");
    }
    return new Uint8Array(await blob.arrayBuffer());
}
startButton.addEventListener("click", async function () {
    if (selectedImages.length === 0) {
        message.textContent = "Please select the images first.";
        return;
    }
    startButton.disabled = true;
    message.textContent = "Converting images into PDF....";
    downloadArea.innerHTML = "";
    try {
        const pdf = await PDFLib.PDFDocument.create();
        for (const file of selectedImages) {
            const imageBytes = await imageToPngBytes(file);
            const image = await pdf.embedPng(imageBytes);
            const page = pdf.addPage([
                image.width,
                image.height
            ]);
            page.drawImage(image, {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height
            });
        }
        const pdfBytes = await pdf.save();
        if (pdfUrl) {
            URL.revokeObjectURL(pdfUrl);
        }
        const blob = new Blob([pdfBytes], {
            type: "application/pdf"
        });
        pdfUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = "My-Images.pdf";
        link.textContent = "Download your PDF";
        downloadArea.appendChild(link);
        message.textContent = "PDF created successfully!!!!";
    } catch (error) {
        console.error(error);
        message.textContent = "Something went wrong when we were creating this PDF.";
    }
    startButton.disabled = false;
});
removeButton.addEventListener("click", function () {
    selectedImages = [];
    imageInput.value = "";
    imageList.innerHTML = "";
    downloadArea.innerHTML = "";
    if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
        pdfUrl = null;
    }
    message.textContent = "The whole images are removed.";
});
