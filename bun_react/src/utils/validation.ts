import {email, string, uint32, z} from "zod"

export const passwordSchema = z
        .string()
        .min(1, {message:"Password is required"})
        .min(8, { message: "Password must be at least 8 characters"})
        .regex(/[^A-Za-z0-9]/, {
            message: "password must contain at least one special character"
    });

const userResponseSchema = z.object({
        ID: z.uint32(),
        Email: z.email(),
        Username: z.string(),
})


export enum Rating {
        MARVEL = "Marvel",
        EXPERIENCE = "Experience",
        GLAZE = "Glaze",
        HATE = "Hate",
        APPRECIATE = "Appreciate",
        LAUGH = "Laugh",
        DISCUSS = "Discuss",
}

export const ratingSchema = z.enum(Rating, {
        message: "Please select a valid rating"
})

export type userResponseType = z.infer<typeof userResponseSchema>

const postResponseSchema = z.object({
        ID: z.uint32(),
        Title: z.string(),
        MediaTitle: z.string(),
        MediaLink: z.url(),
        MediaImage: z.url(),
        Rating: ratingSchema,
        Body: z.string(),
        UserID: z.uint32(),
        Author: userResponseSchema
})

export type postResponseType = z.infer<typeof postResponseSchema>