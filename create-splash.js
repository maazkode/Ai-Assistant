const Jimp = require('jimp');
const fs = require('fs');
const path = require('path');

const srcImage = "C:\\Users\\Maaz\\Downloads\\AiAssistant.png";
const drawablePath = "d:\\Ai Assistant App\\AIAssistantApp\\android\\app\\src\\main\\res\\drawable";

async function createSplashIcon() {
  try {
    const image = await Jimp.read(srcImage);
    if (!fs.existsSync(drawablePath)) {
      fs.mkdirSync(drawablePath, { recursive: true });
    }
    const resizedImage = image.clone().resize(512, 512);
    const iconPath = path.join(drawablePath, "splash_icon.png");
    await resizedImage.writeAsync(iconPath);
    console.log("Splash icon created.");
  } catch (error) {
    console.error(error);
  }
}

createSplashIcon();
