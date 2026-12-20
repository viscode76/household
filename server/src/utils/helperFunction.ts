import type { Response } from "express";

// interface helperFUnctionResponse {
//     res: Response
//     success: boolean;
//     status: number;
//     message: string;
//     data?: any
// }

const successResponse = (res: Response, status: number, success: boolean, message: string, data?: any) => {
    return res.status(status).json({
        status,
        success,
        message,
        data
    })
}

const errorResponse = (res: Response, status: number, success: boolean, message: string) => {
    return res.status(status).json({
        status,
        success,
        message
    })
}

export {
    successResponse, errorResponse
}