const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.use(express.json());
app.use(express.static('public'));

// 🔥 MongoDB Connect
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
.then(()=>console.log("MongoDB Connected"))
.catch(err=>console.log(err));


// ================= SCHEMA =================

// Student Schema
const studentSchema = new mongoose.Schema({
    name:String,
    barcode:String,
    course:String
});

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
    name:String,
    barcode:String,
    course:String,
    date:String
});

const Student = mongoose.model("Student", studentSchema);
const Attendance = mongoose.model("Attendance", attendanceSchema);


// ================= ADD STUDENT =================
app.post('/add-student', async(req,res)=>{

    const {name, barcode, course} = req.body;

    if(!name || !barcode){
        return res.json({message:"Missing data"});
    }

    const exist = await Student.findOne({barcode});
    if(exist){
        return res.json({message:"Student already exists"});
    }

    await Student.create({name, barcode, course});

    res.json({message:"Student added successfully"});
});


// ================= GET STUDENTS =================
app.get('/students', async(req,res)=>{
    const data = await Student.find();
    res.json(data);
});


// ================= DELETE =================
app.post('/delete-student', async(req,res)=>{

    await Student.deleteOne({barcode:req.body.barcode});

    res.json({message:"Student deleted"});
});


// ================= MARK ATTENDANCE =================
app.post('/mark-attendance', async(req,res)=>{

    const {barcode} = req.body;

    const student = await Student.findOne({barcode});

    if(!student){
        return res.json({message:"Student not found"});
    }

    let today = new Date().toISOString().split("T")[0];

    // only one attendance per day
    const exist = await Attendance.findOne({barcode, date:today});

    if(exist){
        return res.json({message:"Already marked today"});
    }

    await Attendance.create({
        name:student.name,
        barcode:barcode,
        course:student.course,
        date:today
    });

    res.json({message:"Attendance Marked"});
});


// ================= GET ATTENDANCE =================
app.get('/attendance', async(req,res)=>{

    const date = req.query.date;

    let data;

    if(date){
        data = await Attendance.find({date});
    }else{
        data = await Attendance.find();
    }

    res.json(data);
});


// ================= START =================
app.listen(3000, ()=>{
    console.log("Server running http://localhost:3000");
});