import express from "express"
import { and, eq } from "drizzle-orm"
import {ENV} from "./config/env.js"
import {db} from "./config/db.js"
import { favouritesTable } from "./db/schema.js"
import job from "./config/cron.js"


const app=express();
const PORT=ENV.PORT || 5001;

if (ENV.NODE_ENV==="production"){job.start();}

app.use(express.json());

app.get("/api/health",(req,res)=>{
    res.status(200).json({success:true});

});

app.post("/api/favourites", async(req, res) =>{
     
    try{
        const{userId,recipeId,  title,image,cookTime,servings}=req.body;
        if(!userId || !recipeId || !title){
            return res.status(400).json({success:false, message: "Missing required fields"});
        }

        const newFavourite=await db.insert(favouritesTable).values({
            userId,
            recipeId,
            title,
            image,
            cookTime,
            servings
        }).returning();
        res.status(201).json({success:true, data: newFavourite});
    } catch (error) {
        console.error("Error adding favourite:", error);
        res.status(500).json({success:false, message: "Internal server error"});
    }
});

app.get("/api/favourites/:userId", async(req, res)=>{
    try{
        const{userId}=req.params;
        const userFavourites=await db.select().from(favouritesTable).where(eq(favouritesTable.userId,userId));

        res.status(200).json({success:true, data:userFavourites});
    }catch(error){
        console.error("Error fetching favourites:", error);
        res.status(500).json({success:false, message: "Internal server error"});
    }
})

app.delete("/api/favourites/:userId/:recipeId", async(req, res) =>{
    try{
        const {userId, recipeId}=req.params;
        const parsedUserId = Number.parseInt(userId, 10);
        const parsedRecipeId = Number.parseInt(recipeId, 10);

        if (Number.isNaN(parsedUserId) || Number.isNaN(parsedRecipeId)) {
            return res.status(400).json({success:false, message:"Invalid favourite IDs"});
        }

        await db.delete(favouritesTable).where(
            and(
                eq(favouritesTable.userId, parsedUserId),
                eq(favouritesTable.recipeId, parsedRecipeId)
            )
        );

        res.status(200).json({success:true,message:"Favourite deleted successfully"});

    }catch(error){
        console.log("Error deleting favourite:", error);
        res.status(500).json({success:false, message: "Internal server error"});
    }
});

app.listen(PORT,()=>{
    console.log("Server is running on PORT:",PORT);
});

