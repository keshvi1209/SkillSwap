import { forwardRef } from "react";
import { Link } from "react-router-dom";

const EXTERNAL = /^(https?:|mailto:|tel:|#)/;

/**
 * Link component handed to Astryx's LinkProvider, so every Astryx link
 * (Button href, SideNavItem, ClickableCard, Link …) navigates client-side.
 * External URLs and new-tab links stay plain anchors.
 */
const RouterLink = forwardRef(function RouterLink({ href, ...props }, ref) {
  if (!href || EXTERNAL.test(href) || props.target === "_blank") {
    return <a ref={ref} href={href} {...props} />;
  }
  return <Link ref={ref} to={href} {...props} />;
});

export default RouterLink;
