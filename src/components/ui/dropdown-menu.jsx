import * as React from "react";
import { clsx } from "clsx";
const DropdownMenuContext = React.createContext(undefined);
export function DropdownMenu({ children }) {
    const [isOpen, setIsOpen] = React.useState(false);
    return (<DropdownMenuContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="relative inline-block text-left">{children}</div>
    </DropdownMenuContext.Provider>);
}
export function DropdownMenuTrigger({ children, asChild = false }) {
    const context = React.useContext(DropdownMenuContext);
    if (!context)
        throw new Error("DropdownMenuTrigger must be used within a DropdownMenu");
    const { isOpen, setIsOpen } = context;
    if (asChild) {
        const child = React.Children.only(children);
        return React.cloneElement(child, {
            onClick: (e) => {
                e.stopPropagation();
                setIsOpen(!isOpen);
                if (child.props.onClick)
                    child.props.onClick(e);
            },
        });
    }
    return (<button onClick={() => setIsOpen(!isOpen)} className="flex items-center justify-center" aria-expanded={isOpen}>
      {children}
    </button>);
}
export function DropdownMenuContent({ children, align = "start" }) {
    const context = React.useContext(DropdownMenuContext);
    if (!context)
        throw new Error("DropdownMenuContent must be used within a DropdownMenu");
    const { isOpen, setIsOpen } = context;
    // Close the dropdown when clicking outside
    React.useEffect(() => {
        if (!isOpen)
            return;
        const handleOutsideClick = (e) => {
            const target = e.target;
            if (!target.closest(".dropdown-menu-content")) {
                setIsOpen(false);
            }
        };
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, [isOpen, setIsOpen]);
    if (!isOpen)
        return null;
    return (<div className={clsx("dropdown-menu-content absolute mt-1 rounded-md bg-popover p-1 shadow-md", "w-48 origin-top-right border border-border z-50", {
            "right-0": align === "end",
            "left-0": align === "start",
            "left-1/2 -translate-x-1/2": align === "center",
        })}>
      {children}
    </div>);
}
export function DropdownMenuItem({ children, onClick, className, disabled = false }) {
    const context = React.useContext(DropdownMenuContext);
    if (!context)
        throw new Error("DropdownMenuItem must be used within a DropdownMenu");
    const { setIsOpen } = context;
    const handleClick = () => {
        if (disabled)
            return;
        if (onClick)
            onClick();
        setIsOpen(false);
    };
    return (<button onClick={handleClick} disabled={disabled} className={clsx("flex w-full items-center rounded-sm px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground", disabled && "opacity-50 cursor-not-allowed", className)}>
      {children}
    </button>);
}
