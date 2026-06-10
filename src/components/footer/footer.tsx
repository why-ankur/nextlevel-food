import React from "react";
import classes from "./footer.module.css";

const Footer = () => {
  return (
    <>
      <footer className={classes.footer}>
          <p>NextLevel Food</p>
          <p>|</p>
          <p>
            Created with ❤️ by{" "}
            <a href="https://www.linkedin.com/in/ankur-jaiswar-098641406/" target="_blank">
              Ankur Jaiswar            </a>
          </p>
      </footer>
    </>
  );
};

export default Footer;
