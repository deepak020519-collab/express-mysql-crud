require("dotenv").config();
const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require("express");
const path = require("path");
const methodOverride = require('method-override')

const app = express();

app.use(methodOverride('_method'))
app.use(express.urlencoded({extended: true}));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, "public")));

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ]
}

// let q = "insert into user (id, username, email, password) values ?";
// let data =[]
// for(let i=1; i<=100; i++){
//   data.push(getRandomUser());
// }

app.get("/", (req, res) => {
  let q = `select count(*) from user`;
  try{
    connection.query(q, (err, result) => {
        if(err) throw err;
        let count = result[0]["count(*)"];
        res.render("home.ejs", {count});
    })
  }catch(err){
    console.log(err);
    res.send("Some error in DB")
  }  
})

app.get("/user", (req, res) => {
  let q = `select * from user`;
  try{
    connection.query(q, (err, result) => {
      if(err) throw err;
      let users = result;
      res.render("show.ejs", {users});
    })
  }catch(err){
    res.send("Some error in DB")
  }
})


app.get("/user/:id/edit", (req,res) => {
  let {id} = req.params;
  let q = `select * from user where id = '${id}'`;
   try{
    connection.query(q, (err, result) => {
      if(err) throw err;
      let user = result[0];
      res.render("edit.ejs", {user})
    })
  }catch(err){
    res.send("Some error in DB")
  }
})

//update (db) route
app.patch("/user/:id", (req, res) => {
   let {id} = req.params;
   let{password: fromPassword, username: newUsername} = req.body;
  let q = `select * from user where id = '${id}'`;
   try{
    connection.query(q, (err, result) => {
      if(err) throw err;
      let user = result[0];
      if(fromPassword != user.password){
        res.send("Wrong Password");
      }else{
        let q2 = `update user set username = '${newUsername}' where id = '${id}'`;
        connection.query(q2, (err, result) => {
          if(err) throw err;
          res.redirect("/user");
        })
      }
    })
  }catch(err){
    res.send("Some error in DB")
  }
})


app.get("/user/:id/delete", (req,res) => {
  let {id} = req.params;
  let q = `select * from user where id = '${id}'`;
   try{
    connection.query(q, (err, result) => {
      if(err) throw err;
      let user = result[0];
      res.render("delete.ejs", {user})
    })
  }catch(err){
    res.send("Some error in DB")
  }
});

//Delete
app.delete("/user/:id", (req, res) => {
   let {id} = req.params;
   let{email, password} = req.body;
  let q = `select * from user where id = '${id}'`;
   try{
    connection.query(q, (err, result) => {
      if(err) throw err;
      let user = result[0];
      if(password != user.password){
        res.send("Wrong Password");
      }else{
        let q2 = `delete from user where id = '${id}'`;
        connection.query(q2, (err, result) => {
          if(err) throw err;
          res.redirect("/user");
        })
      }
    })
  }catch(err){
    res.send("Some error in DB")
  }
})

app.get("/user/new", (req, res) => {
  res.render("new.ejs");
})

app.post("/user", (req, res) => {
  let{id, username, email, password} = req.body;
  let q = `INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)`;
  let values = [id, username, email, password];
  try{
    connection.query(q, values, (err, result) => {
      if(err) throw err;
      res.redirect("/user");
    })
  }catch(err){
    res.send("Some error in DB");
  } 
})

app.listen("8080", (req, res) => {
  console.log("server is listening to port 8080");
})


// connection.end();