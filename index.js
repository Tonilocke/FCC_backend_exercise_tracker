const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
const mongoose = require("mongoose");
mongoose.connect(process.env.URI).then(()=>{console.log("Server Connected to DB")});
app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({extended: true}));


const userSchema = new mongoose.Schema({
  username: String
});
const User = mongoose.model("User", userSchema);
const exerciseSchema = new mongoose.Schema({
  userId: String,
  username: String,
  description: String,
  duration: Number,
  date: Date
});
const Exercise = mongoose.model("Exercise", exerciseSchema);
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

app.get("/api/users",async function(req,res){
  const users = await User.find({});
  const result = [];
  users.filter(el => result.push({username: el.username, _id: el._id }) );
  res.json(result);
});

app.post("/api/users",async function(req,res){
  const username = req.body.username;
  await User.insertOne({username: username});
  const result = await User.findOne({username: username});
  const id = result._id;
  res.json({username: username, _id: id });
});
app.post("/api/users/:_id/exercises",async function(req,res){
  const id = req.params._id;
  const userResult = await User.findOne({_id: id});
  const exercise = {
    userId: req.params._id.toString(),
    username: userResult.username,
    description: req.body.description,
    duration: parseInt(req.body.duration),
    date: req.body.date ? new Date(req.body.date).toDateString() : new Date().toDateString()
  };
  await Exercise.insertOne(exercise);
  
  const user = {
    username: userResult.username,
    _id: userResult._id,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date
  }
  console.log(user);
  res.json(user);
});
app.get("/api/users/:_id/logs",async function(req,res){
  const id = req.params._id;
  console.log(req.query);
  const fromQueryParam = req.query.from;
  const toQueryParam = req.query.to;
  const limitQueryParam = req.query.limit; 
  const exercises = await Exercise.find({userId: id});
  let log = []
  exercises.filter(el=>log.push({description: el.description, duration: el.duration, date: el.date}));
  console.log("Len: "+log.length);
  log.forEach(el => el.date = el.date.toDateString());
  log = filterLog(log, fromQueryParam, toQueryParam, limitQueryParam);
  const user = await User.findOne({_id: id});
  res.json({user: user, count: log.length, log: log});
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
function filterLog(log, fromQueryParam, toQueryParam, limitQueryParam){
  log.filter(el => console.log(new Date(el.date).getTime()));
  if(fromQueryParam){
    log = log.filter(el => new Date(el.date).getTime() >= new Date(fromQueryParam).getTime());
  }
  if(toQueryParam){
    log = log.filter(el => new Date(el.date).getTime() <= new Date(toQueryParam).getTime());
  }
  if(limitQueryParam){
    log.length = limitQueryParam;
  }
  return log;
}