import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/* eslint-disable react/prop-types */

const PassField = ({ label, c, ...input }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="sp-pass">
      <label className="sp-field">{label}<input {...input} type={open ? 'text' : 'password'} required minLength={6} /></label>
      <button type="button" onClick={() => setOpen(!open)} aria-label={open ? c.hide : c.show}>{open ? <EyeOff size={21} aria-hidden /> : <Eye size={21} aria-hidden />}</button>
    </div>
  );
};

export default PassField;
