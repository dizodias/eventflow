package com.eventmanagement.dto;

import com.eventmanagement.entity.Role;

public class LoginResponse {

    private String token;
    private String login;
    private Role role;

    public LoginResponse() {
    }

    public LoginResponse(String token, String login, Role role) {
        this.token = token;
        this.login = login;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getLogin() {
        return login;
    }

    public void setLogin(String login) {
        this.login = login;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
