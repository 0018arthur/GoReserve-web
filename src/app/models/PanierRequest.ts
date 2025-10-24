import { PanierItem } from "./panierItem";

export interface PanierRequest{
    montantTotal: number;
    utilisateurTrackingId: string;
    items: PanierItem[];
}