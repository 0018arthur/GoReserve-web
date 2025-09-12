export interface RegisterUserRequest{
    nom:string;
    prenom:string;
    email:string;
    password:string;
    adresse:string;
    telephone:string;
    role:string;
    typeDeDemande:string;
    soumisFormulaireDemande:boolean;
}