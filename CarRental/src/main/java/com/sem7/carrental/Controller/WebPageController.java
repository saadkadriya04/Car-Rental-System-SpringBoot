package com.sem7.carrental.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class WebPageController {

    /**
     * This method maps the root URL ("/") of your application.
     * FIX: Redirects to "signin.html" which uses the correct "signin-up.js"
     * instead of "login.html".
     */
    @GetMapping("/")
    public String redirectToLogin() {
        return "redirect:/Index.html";
    }
}