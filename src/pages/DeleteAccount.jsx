import React from "react";
import {Link} from "react-router-dom";

export default function DeleteAccount(){
  return <>
    <h2>Account settings</h2>
    <p>Self-service account deletion is unavailable. Your account and records are unchanged.</p>
    <Link to="/space">Return to private space</Link>
  </>;
}
