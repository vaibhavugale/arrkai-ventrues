"use client";

import { useEffect, useState } from "react";
import { API_BASE } from "@/store/api/baseApi";
import { productsApi } from "@/store/api/productsApi";
import { useAppDispatch } from "@/store/hooks";
import type { AuctionStatus } from "@/types/api";

export interface LiveAuctionPatch {
  highest_bid?: string | null;
  auction_end_time?: string | null;
  auction_status?: AuctionStatus | null;
  winner_id?: string | null;
}

interface AuctionWsMessage {
  event: "bid_placed" | "auction_extended" | "auction_closed";
  data: {
    product_id: string;
    highest_bid?: string;
    bidder_name?: string;
    auction_end_time?: string;
    auction_status?: AuctionStatus;
    winner_id?: string | null;
    bought_now?: boolean;
  };
}

/**
 * Subscribes to live auction WebSocket updates (`bid_placed`, `auction_extended`, `auction_closed`)
 * and invalidates affected RTK Query cache tags.
 */
export function useAuctionSocket(productId: string, enabled: boolean) {
  const dispatch = useAppDispatch();
  const [liveAuctionPatch, setLiveAuctionPatch] = useState<LiveAuctionPatch>(
    {},
  );
  const [liveNotice, setLiveNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!productId || !enabled) return;

    const wsBase = API_BASE.replace(/^http/, "ws");
    const ws = new WebSocket(`${wsBase}/products/${productId}/ws`);

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as AuctionWsMessage;

        if (msg.event === "bid_placed") {
          setLiveAuctionPatch((prev) => ({
            ...prev,
            highest_bid: msg.data.highest_bid ?? prev.highest_bid,
            auction_end_time:
              msg.data.auction_end_time ?? prev.auction_end_time,
          }));
          setLiveNotice(
            `New bid ${msg.data.highest_bid ?? ""} placed by ${msg.data.bidder_name ?? "a buyer"}`,
          );
          dispatch(
            productsApi.util.invalidateTags([
              { type: "Bids", id: productId },
              { type: "Product", id: productId },
            ]),
          );
        } else if (msg.event === "auction_extended") {
          setLiveAuctionPatch((prev) => ({
            ...prev,
            auction_end_time:
              msg.data.auction_end_time ?? prev.auction_end_time,
          }));
          setLiveNotice(
            "Anti-sniping triggered: auction extended by 2 minutes.",
          );
          dispatch(
            productsApi.util.invalidateTags([
              { type: "Product", id: productId },
            ]),
          );
        } else if (msg.event === "auction_closed") {
          setLiveAuctionPatch((prev) => ({
            ...prev,
            auction_status: msg.data.auction_status ?? prev.auction_status,
            winner_id: msg.data.winner_id ?? prev.winner_id,
            highest_bid: msg.data.highest_bid ?? prev.highest_bid,
          }));
          setLiveNotice(
            `Auction closed (${msg.data.auction_status ?? "ENDED"}).`,
          );
          dispatch(
            productsApi.util.invalidateTags([
              { type: "Product", id: productId },
              { type: "Bids", id: productId },
              "MyWins",
            ]),
          );
        }
      } catch {
        // Ignore malformed WebSocket messages
      }
    };

    return () => {
      ws.close();
    };
  }, [productId, enabled, dispatch]);

  return { liveAuctionPatch, liveNotice };
}

