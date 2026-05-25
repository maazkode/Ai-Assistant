const Jimp = require('jimp');
const fs = require('fs');
const path = require('path');

const srcImage = "C:\\Users\\Maaz\\Downloads\\AiAssistant.png";
const baseResPath = "d:\\Ai Assistant App\\AIAssistantApp\\android\\app\\src\\main\\res";

const sizes = {
  "mdpi": 48,
  "hdpi": 72,
  "xhdpi": 96,
  "xxhdpi": 144,
  "xxxhdpi": 192
};

async function resizeIcons() {
  try {
    const image = await Jimp.read(srcImage);

    for (const [dpi, size] of Object.entries(sizes)) {
      const folderPath = path.join(baseResPath, `mipmap-${dpi}`);
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }

      const resizedImage = image.clone().resize(size, size);
      
      const iconPath = path.join(folderPath, "ic_launcher.png");
      await resizedImage.writeAsync(iconPath);
      
      const roundIconPath = path.join(folderPath, "ic_launcher_round.png");
      // Let's create a round icon using jimp (circle mask)
      const roundImage = image.clone().resize(size, size);
      roundImage.circle();
      await roundImage.writeAsync(roundIconPath);
      
      console.log(`Created icons in mipmap-${dpi}`);
    }

    console.log("All icons resized successfully.");
  } catch (error) {
    console.error("Error resizing icons:", error);
  }
}

resizeIcons();
