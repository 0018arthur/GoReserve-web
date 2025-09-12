export interface Utilisateur{
    trackingId:string;
    nom:string;
    prenom:string
    adresse:string;
    telephone:string;
    email:string;
    password:string;
    role:string;
    typeDeDemande:string;
    soumisFormulaireDemande:boolean;
    createdAt:Date;

}