package com.vouch.Service;

import com.vouch.LogIn.AuthenticatedPrincipal;

public interface LoginService {

    AuthenticatedPrincipal authenticate(String email, String password, int type);
}
