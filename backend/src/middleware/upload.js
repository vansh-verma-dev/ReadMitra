import multer from "multer";

const allowTypes =  [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const fileFilter = (req , file , cb)=>{
    if(allowTypes.includes(file.mimetype)){
        cb(null , true);
    }else{
        const err = new Error("Only JPG , PNG or webp image are allowed");
        err.statusCode = 400;
        cb(err);
    }

}

    const uplord = multer({
        storage: multer.memoryStorage(),
        fileFilter,
        limits: {fileSize : 5 * 1024 * 1024}
    })

    export default uplord;