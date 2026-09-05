export const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: "us-east-2_ifZkoZ8be",
      userPoolClientId: "39v779f0or28tr75ems21ks096",
      loginWith: {
        oauth: {
          domain: "us-east-2ifzkoz8be.auth.us-east-2.amazoncognito.com",
          scopes: ["openid"],
          redirectSignIn: ["http://localhost:5173/"],
          redirectSignOut: ["http://localhost:5173/"],
          responseType: "code",
        },
      },
    },
  },
};