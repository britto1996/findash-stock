"use server";

import Watchlist from "@/database/Models/Watchlist.models";
import { connectToDatabase } from "@/database/mongoose";
import { getCurrentUserEmail } from "./user.actions";
import { auth } from "../Better-Auth/auth";
import { headers } from "next/headers";

/** function to fetch watch list symbols */
export async function getWatchlistSymbolsByEmail(
  email: string,
): Promise<string[]> {
  if (!email) return [];
  try {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error("MongoDB Connection Not Found");

    const user = await db
      .collection("user")
      .findOne<{ _id?: unknown; id?: string; email?: string }>({ email });

    if (!user) {
      return [];
    }

    const userId = (user.id as string) || String(user?._id || "");
    if (!userId) return [];

    const items = await Watchlist.find({ userId }, { symbol: 1 }).lean();
    return items?.map((i) => String(i.symbol));
  } catch (error) {
    console.error("Error fetching user watchlist:", error);
    return [];
  }
}

/** function to add your favorite watchlists */
export async function addToWatchList(
  email: string,
  symbol: string,
  company: string,
) {
  try {
    if (!email || !symbol || !company) {
      return { success: false, error: "Missing required parameters" };
    }

    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error("MongoDB Connection Not Found");
    const user = await db.collection("user").findOne({ email });
    if (!user) {
      return { success: false, error: "User not found" };
    }
    const userId = user.id || String(user._id || "");

    const count = await mongoose.connection.db
      .collection("watchlists")
      .find({ userId })
      .toArray();

    if (!userId) {
      return { success: false, error: "User ID not found" };
    }
    await Watchlist.findOneAndUpdate(
      {
        userId,
        symbol: symbol.toUpperCase(),
      },
      {
        $setOnInsert: {
          userId,
          symbol: symbol.toUpperCase(),
          company,
          addedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
      },
    );
    return {
      success: true,
      message: "Stock added to watchlist",
      count: count.length + 1,
    };
  } catch (error) {
    console.log("Error adding stock to watchlist:", error);
    return {
      success: false,
      message: "Failed to add stock",
    };
  }
}

/** function to remove your favorite watchlist */
export async function removeFromWatchList(email: string, symbol: string) {
  try {
    if (!email || !symbol) {
      return { success: false, message: "Missing required fields" };
    }
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error("MongoDB Connection Not Found");
    const user = await db.collection("user").findOne({ email });
    if (!user) {
      return { success: false, message: "User not found" };
    }
    const userId = user.id || String(user._id || "");
    if (!userId) {
      return { success: false, message: "User ID not found" };
    }
    await Watchlist.deleteOne({
      userId,
      symbol: symbol.toUpperCase(),
    });
    const count = await mongoose.connection.db
      .collection("watchlists")
      .find({ userId })
      .toArray();
    return {
      success: true,
      message: "Stock removed from watchlist",
      count: count.length,
    };
  } catch (error) {
    console.log("Error removing stock from watchlist:", error);
    return {
      success: false,
      message: "Failed to remove stock",
    };
  }
}
