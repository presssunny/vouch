package com.sunny.Service;

import com.sunny.LogIn.AuthenticatedPrincipal;

public interface LoginService {

    AuthenticatedPrincipal authenticate(String email, String password, int type);
}
