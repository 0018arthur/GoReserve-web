import { MenuResponse } from "../models/MenuResponse";
import { PanierItem } from "./panierItem";

export interface PanierResponse{
    trackingId: string;
    items: PanierItem[];
    montantTotal: number;
    utilisateurEmail: string;
}