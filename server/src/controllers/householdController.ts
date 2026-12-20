import axios from "axios";
import type { Request, Response } from "express";
import * as cheerio from "cheerio";
import { errorResponse, successResponse } from "../utils/helperFunction.js";


const houseHold = async (req: Request, res: Response) => {
    try {

        const { email, choice } = req.body;

        const form = new FormData()

        form.append("email", email);
        form.append("choice", choice);
        form.append("ajax_fetch", "1");

        const url = process.env.NFPRO as string

        const response = await axios.post(url, form);

        const resp = response?.data;

        const html = resp?.result_html;

        //to get the opt from the html

        const $ = cheerio.load(html || "");

        //find the sing in request
        const anchor = $("a").first();

        let href = "";
        if (anchor) {
            href = anchor.attr("href") || "";
        }

        const firstSpan = $("span").first();

        const otp = firstSpan.attr("data-nf-otp")

        console.log("OTP", otp);

        const data = {
            result: resp,
            OTP: otp,
            signinLink: href
        }

        return successResponse(res, 200, true, "OTP fetched SUccessfully", data)

    } catch (error) {
        console.log(error);

        return errorResponse(res, 500, false, `Failed to fectch the houshold ${error}`)
    }
}

export { houseHold }