const generateCaption = require("../services/ai.service");
const uploadFile = require("../services/storage.service");
const { v4: uuidv4 } = require("uuid");
const postModel = require("../models/post.model");

async function getCaption(req, res) {
  const file = req.file;

  const base64Image = new Buffer.from(file.buffer).toString("base64");

  const response = await generateCaption(base64Image);

  res.status(200).json({
    caption: response,
  });
}

async function postController(req, res) {
  const file = req.file;
  const { caption } = req.body;

  const response = await uploadFile(file.buffer, `${uuidv4()}`);
  //   const caption = await generateCaption(base64Image);

  // const [caption, response] = await Promise.all([
  //   generateCaption(base64Image),
  //   uploadFile(file.buffer, `${uuidv4()}`),
  // ]);

  const post = await postModel.create({
    image: response.url,
    caption: caption,
  });

  res.status(201).json({
    post,
  });
}

async function profileController(req, res) {
  const posts = await postModel.find();
  console.log(posts);
  res.json({
    posts,
  });
}

module.exports = {
  postController,
  profileController,
  getCaption
};
