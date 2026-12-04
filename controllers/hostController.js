const fs = require("fs");
const rootDir = require("../utils/pathUtil");
const Home = require("../models/home");
const Favourite = require("../models/favourite");

exports.getAddHome = (req, res, next) => {

  res.render("host/edit-home", {
    pageTitle: "Add Home to airbnb",
    currentPage: "addHome",
    editing: false,
    isLoggedIn: req.isLoggedIn,
    user:req.session.user,
  });
};

exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === "true";

  Home.findById(homeId).then((home) => {
    if (!home) {
      console.log("Home not found for editing.");
      return res.redirect("/host/host-home-list");
    }

    console.log(homeId, editing, home);
    res.render("host/edit-home", {
      home: home,
      pageTitle: "Edit your Home",
      currentPage: "host-homes",
      editing: editing,
      isLoggedIn: req.isLoggedIn,
      user:req.session.user,
    });
  });
};

exports.getHostHomes = (req, res, next) => {
  Home.find().then((registeredHomes) => {
    res.render("host/host-home-list", {
      registeredHomes: registeredHomes,
      pageTitle: "Host Homes List",
      currentPage: "host-homes",
      isLoggedIn: req.isLoggedIn,
      user:req.session.user,
    });
  });
};

exports.postAddHome = (req, res, next) => {
  const { housename, price, location, rating, description } =
    req.body;
    console.log(housename, price, location, rating,  description);
    console.log(req.file);
    if(!req.file) {
      return res.status(400).send("No file uploaded.");
    }
    const photo = "/uploads/" + req.file.filename; // Get the path of the uploaded file
  const home = new Home({
    housename,
    price,
    location,
    rating,
    photo,
    description,
  });
  home.save().then(() => {
    console.log("Home Saved successfully");
  });

  res.redirect("/host/host-home-list");
};

exports.postEditHome = (req, res, next) => {
  const { id, housename, price, location, rating, description } =
    req.body;

  Home.findById(id).then((home) => {
    home.housename = housename;
    home.price = price;
    home.location = location;
    home.rating = rating;
   
    home.description = description;
    if(req.file) {
      fs.unlink(home.photo, (err) => {
        if (err) {
          console.log("Error while deleting old photo:", err);
        }
      });
      home.photo = "/uploads/" + req.file.filename;
    }  
    
    home.save().then((result) => {
      console.log("Home updated ", result);
    }).catch(err => {
      console.log("Error while updating ", err);
    })
    res.redirect("/host/host-home-list");
  }).catch(err => {
    console.log("Error while finding home ", err);
  });
};

exports.postDeleteHome = async (req, res, next) => {
  try {
    const homeId = req.params.homeId;

    // Delete associated favourite records
    await Favourite.deleteMany({ houseId: homeId });

    // Delete the Home
    await Home.findByIdAndDelete(homeId);

    res.redirect("/host/host-home-list");
  } catch (err) {
    next(err);
  }
};
