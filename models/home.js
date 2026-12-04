
const mongoose=require('mongoose');
const favourite = require('./favourite');
 const homeSchema=mongoose.Schema({
  housename:{type:String,required:true},
  price:{type:Number,require:true},
  location:{type:String,require:true},
  rating:{type:Number,required:true},
  photo:String,
  description:String,
 });
 homeSchema.pre('findOneDelete',async function(next){
  console.log("came to delete huck");
  const homeId=this.Query()._id;
  await Favourite.deleteMany({houseId:homeId});
  next();
 })
 module.exports=mongoose.model('Home',homeSchema);
