export const pretty=date=>new Date(date+"T12:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
export async function thumbnail(file){
  if(!file || !["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>12000000)throw Error("Choose a JPEG, PNG or WebP under 12 MB.");
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=144;
  const side=Math.min(bitmap.width,bitmap.height);
  canvas.getContext("2d").drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,144,144);
  bitmap.close();
  return canvas.toDataURL("image/jpeg",.76);
}
