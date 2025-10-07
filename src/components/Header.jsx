import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FontLogo from "../assets/categorizrFontLogo.png";
import { UserCircle, Check } from "lucide-react";
import { useData } from "../context/DataContext";
import { useCurrency } from "../context/CurrencyContext";
const Header = () => {
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const langRef = useRef(null);
  const profileRef = useRef(null);
  const { clearAllData } = useData();
  const { language, setLanguage, languages, flags } = useCurrency();
  const handleLogout = () => {
    localStorage.clear();
    clearAllData();
    navigate("/login");
  };
  // When click outside both profile dropdown and language selector will be closed 
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        (langRef.current && !langRef.current.contains(event.target)) &&
        (profileRef.current && !profileRef.current.contains(event.target))
      ) {
        setShowLangMenu(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  return (
    <header className="bg-black text-white px-6 py-3 flex items-center justify-between shadow-md relative">
      {/* Logo */}
      <div className="flex items-center">
        <img src={FontLogo} alt="Categorizr Logo" className="h-8 w-auto object-contain" />
      </div>
      <div className="flex items-center gap-4 relative">
        {/* Language Selector */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => {
              setShowLangMenu((v) => !v);
              setShowProfileMenu(false);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-300 to-blue-600 text-white px-5 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <span className="text-base lg:text-xl leading-none relative -top-0.5">{flags[language]}</span>
            <span className="font-semibold capitalize leading-none">{language}</span>
          </button>
          {showLangMenu && (
            <div className="absolute right-0 mt-2 bg-blue-50 text-black rounded-xl shadow-2xl w-60 z-50 border overflow-hidden animate-fadeIn">
              {languages.map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    setShowLangMenu(false);
                  }}
                  className={`flex items-center justify-between gap-3 w-full text-left px-5 py-3 m-0 transition-all 
                    hover:bg-gradient-to-r hover:from-blue-400 hover:to-blue-600 hover:text-white`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-base lg:text-xl leading-none relative -top-0.5">{flags[lang]}</span>
                    <span className="font-medium capitalize">{lang}</span>
                  </div>
                  {lang === language && <Check size={18} />}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Profile Icon */}
        <div ref={profileRef}>
          <UserCircle
            size={34}
            className="cursor-pointer hover:text-blue-300 transition-colors"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowLangMenu(false);
            }}
          />
          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute top-16 right-0 mt-1 bg-white text-black rounded-2xl shadow-lg w-36 z-50 border overflow-hidden animate-fadeIn">
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
export default Header;