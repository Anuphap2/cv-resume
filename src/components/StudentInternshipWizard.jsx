import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  LinearProgress,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import {
  Add,
  ArrowForward,
  Check,
  ChevronLeft,
  Close,
  CloudUpload,
  ContentCopy,
  DeleteOutlined,
  DescriptionOutlined,
  Download,
  ErrorOutlineOutlined,
  FitScreen,
  InfoOutlined,
  MoreVert,
  PhotoCamera,
  RestartAlt,
  Translate,
  Visibility,
  VisibilityOff,
  ZoomIn,
} from '@mui/icons-material';
import { getStudentPdf, removeStudentAttachment, saveStudentPdf } from '../utils/studentCvAttachments';
import { useLanguage } from '../i18n';

const MAX_PDF_ACTIVITIES = 3;
const MAX_PDF_SKILLS = 3;
const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024;
const PHOTO_MAX_DIMENSION = 480;
const PHOTO_JPEG_QUALITY = 0.82;
const A4_WIDTH = 595;
const A4_MIN_HEIGHT = 842;

const PINE = '#0F5C4D';
const PINE_HOVER = '#0B473B';
const PINE_TINT = '#EBF3F1';
const PINE_BORDER = '#C3DDD7';
const INK = '#14171C';
const INK_SECONDARY = '#4B5563';
const INK_MUTED = '#5C6675';
const HAIRLINE = '#E2E5E9';
const INPUT_BORDER = '#D5DAE0';
const SURFACE_SUBTLE = '#F7F8FA';
const DESK_PREVIEW = '#EAECEF';
const WARNING_INK = '#9A5B13';
const WARNING_BG = '#FEF4E6';
const WARNING_BORDER = '#F5D099';
const DANGER_INK = '#B42318';
const DANGER_BG = '#FEF3F2';
const DANGER_BORDER = '#FECDCA';

const copy = {
  th: {
    title: 'ประวัติย่อสมัครฝึกงาน',
    steps: ['ข้อมูลนักศึกษา', 'การศึกษา', 'กิจกรรมและทักษะ', 'สรุปและส่งออก'],
    stepHeadings: ['ข้อมูลนักศึกษา', 'ประวัติการศึกษา', 'กิจกรรม ทักษะ และบุคคลอ้างอิง', 'ตรวจสอบและส่งออก'],
    stepSubtitles: [
      'กรอกข้อมูลส่วนตัวและรูปถ่ายสำหรับหน้าแรกตามแบบมหาวิทยาลัย',
      'ระบุข้อมูลมัธยมศึกษาตอนปลายและมหาวิทยาลัยที่กำลังศึกษา',
      'แบบฟอร์มหน้าเดียวจะแสดงสูงสุด 3 กิจกรรมและ 3 ทักษะแรก',
      'แนบ Transcript และเอกสารที่เกี่ยวข้อง แล้วรวมเป็น PDF เดียว',
    ],
    addressSection: 'ที่อยู่',
    contactSection: 'ช่องทางติดต่อและงานอดิเรก',
    highSchoolSection: 'มัธยมศึกษาตอนปลาย',
    universitySection: 'มหาวิทยาลัยปัจจุบัน',
    activitiesSection: 'กิจกรรมและการฝึกอบรม',
    skillsSection: 'ทักษะ',
    referencesSection: 'บุคคลอ้างอิง',
    attachmentsSection: 'เอกสารแนบ',
    reviewSection: 'สรุปข้อมูลก่อนส่งออก',
    reviewContact: 'โทรศัพท์ / อีเมล',
    reviewFacultyMajor: 'คณะ / สาขา',
    reviewYearGpa: 'ชั้นปี / GPA',
    reviewPdfItems: 'รายการใน PDF',
    fullName: 'ชื่อ-นามสกุล',
    studentId: 'รหัสนักศึกษา',
    age: 'อายุ',
    nickname: 'ชื่อเล่น',
    nationality: 'สัญชาติ',
    religion: 'ศาสนา',
    phone: 'เบอร์โทรศัพท์',
    email: 'อีเมล',
    lineId: 'Line ID',
    permanentAddress: 'ภูมิลำเนา / ที่อยู่ตามทะเบียนบ้าน',
    currentAddress: 'ที่อยู่ปัจจุบัน',
    currentAddressPlaceholder: 'บ้านเลขที่ ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์',
    sameAsPermanent: 'เหมือนที่อยู่ตามทะเบียนบ้าน',
    addressCopied: 'คัดลอกที่อยู่ตามทะเบียนบ้านแล้ว',
    hobbies: 'งานอดิเรก / สิ่งที่สนใจ',
    photo: 'รูปถ่ายนักศึกษา',
    uploadPhoto: 'อัปโหลดรูป',
    replacePhoto: 'เปลี่ยนรูป',
    removePhoto: 'ลบรูปถ่าย',
    photoHint: 'ย่อขนาดอัตโนมัติ (สูงสุด 480px) และเก็บไว้เฉพาะในอุปกรณ์นี้',
    photoInvalid: 'กรุณาเลือกไฟล์รูปภาพ (JPG, PNG หรือ WebP)',
    photoReadError: 'อ่านไฟล์รูปภาพไม่สำเร็จ กรุณาลองเลือกไฟล์อื่น',
    photoRemoved: 'ลบรูปถ่ายแล้ว',
    noPhoto: 'รูปถ่าย',
    highSchool: 'โรงเรียนเดิม',
    highSchoolYear: 'ปีที่จบ',
    highSchoolDistrict: 'อำเภอ',
    highSchoolProvince: 'จังหวัด',
    highSchoolPlan: 'แผนการเรียน',
    university: 'มหาวิทยาลัย',
    faculty: 'คณะ',
    major: 'สาขาวิชา',
    yearLevel: 'ชั้นปี',
    gpa: 'เกรดเฉลี่ยสะสม',
    activity: 'ชื่อกิจกรรม/การอบรม',
    details: 'รายละเอียดหรือบทบาท',
    year: 'ปี',
    skill: 'ทักษะ',
    evidence: 'ตัวอย่างที่เคยใช้ (ไม่บังคับ)',
    evidencePlaceholder: 'เช่น ใช้ในโครงงานรายวิชา หรือกิจกรรมชมรม',
    skillHelp: 'ไม่ต้องระบุระดับทักษะ ใส่เฉพาะทักษะที่ยกตัวอย่างได้จริง',
    pdfLimitHintActivities: 'หน้า PDF แสดงเฉพาะ 3 กิจกรรมแรกที่มีข้อมูล',
    pdfLimitHintSkills: 'หน้า PDF แสดงเฉพาะ 3 ทักษะแรกที่มีข้อมูล',
    pdfOverflowActivities: (extra) => `มีกิจกรรมเกิน 3 รายการ — อีก ${extra} รายการจะไม่แสดงในหน้า PDF`,
    pdfOverflowSkills: (extra) => `มีทักษะเกิน 3 รายการ — อีก ${extra} รายการจะไม่แสดงในหน้า PDF`,
    previewOverflowTitle: 'จำกัดการแสดงผลบนหน้าแรก',
    previewOverflowSummary: (actExtra, skillExtra) => {
      const parts = [];
      if (actExtra > 0) parts.push(`${actExtra} กิจกรรม`);
      if (skillExtra > 0) parts.push(`${skillExtra} ทักษะ`);
      return `อีก ${parts.join(' และ ')} ไม่แสดงในหน้าแรก (แบบฟอร์มแสดงสูงสุดหัวข้อละ 3 รายการ)`;
    },
    inPdfBadge: (rank) => `#${rank} ใน PDF`,
    notInPdfBadge: 'ไม่แสดงใน PDF',
    itemIndexBadge: (index) => `#${index}`,
    advisor: 'อาจารย์ที่ปรึกษา',
    guardian: 'ผู้ปกครอง',
    referenceName: 'ชื่อ-นามสกุล',
    relationship: 'ความเกี่ยวข้อง',
    referencePhone: 'เบอร์โทรศัพท์',
    referenceAddress: 'ที่อยู่',
    thaiTranscriptLabel: 'Transcript ภาษาไทย',
    englishTranscriptLabel: 'Transcript ภาษาอังกฤษ',
    certificatesLabel: 'ใบประกาศ / เกียรติบัตร',
    badgeRequired: 'จำเป็น',
    badgeAttached: 'แนบแล้ว',
    badgeOptional: 'ไม่บังคับ',
    dropHintSingle: 'ลากไฟล์ PDF มาวางที่นี่ หรือคลิกเลือก (ไม่เกิน 15 MB)',
    dropHintMultiple: 'ลากไฟล์ PDF มาวางได้หลายไฟล์ หรือคลิกเลือก (ไฟล์ละไม่เกิน 15 MB)',
    upload: 'เลือกไฟล์ PDF',
    add: 'เพิ่มรายการ',
    remove: 'ลบ',
    removeActivityAria: (index) => `ลบกิจกรรมรายการที่ ${index}`,
    removeSkillAria: (index) => `ลบทักษะรายการที่ ${index}`,
    removeFileAria: (name) => `ลบไฟล์ ${name}`,
    pagesUnit: (count) => `${count} หน้า`,
    totalPdfPages: (count) => `เอกสารรวมทั้งหมด ${count} หน้า (รวมหน้าประวัติย่อ 1 หน้า)`,
    fullNameRequired: 'กรุณากรอกชื่อ-นามสกุลก่อนดาวน์โหลดเอกสาร',
    required: 'ต้องแนบ Transcript ภาษาไทย (PDF) ก่อนรวมเอกสาร',
    missingChecklistTitle: 'ข้อมูลที่จำเป็นก่อนดาวน์โหลด PDF',
    goToFullName: 'ไปกรอกชื่อ-นามสกุล',
    goToTranscript: 'ไปแนบ Transcript ภาษาไทย',
    notPdfError: 'รองรับเฉพาะไฟล์ PDF (.pdf) เท่านั้น',
    badFile: 'อ่านไฟล์ PDF ไม่ได้ กรุณาเลือกไฟล์ที่ไม่เสียหายและไม่ล็อกรหัสผ่าน',
    tooLarge: 'ไฟล์ต้องมีขนาดไม่เกิน 15 MB',
    storageError: 'บันทึกไฟล์ในเบราว์เซอร์ไม่สำเร็จ ตรวจสอบพื้นที่ว่างแล้วลองอีกครั้ง',
    saved: 'บันทึกในเครื่องแล้ว',
    privacy: 'ข้อมูลและเอกสารอยู่ในเบราว์เซอร์นี้เท่านั้น ไม่มีการอัปโหลดขึ้นเซิร์ฟเวอร์',
    back: 'ย้อนกลับ',
    next: 'ถัดไป',
    preview: 'ตัวอย่าง',
    closePreview: 'ปิดตัวอย่าง',
    previewPageLabel: 'หน้า 1 · A4',
    previewSubheading: 'Transcript และใบประกาศจะต่อท้ายหน้านี้ใน PDF ที่ดาวน์โหลด',
    previewEmptyHint: 'เริ่มกรอกข้อมูลในขั้นตอนที่ 1 เพื่อดูตัวอย่างหน้าแรก',
    zoomFit: 'พอดีจอ',
    zoomActual: '100%',
    zoomControlsAria: 'ปรับขนาดมุมมองตัวอย่าง',
    stepNavAria: 'เลือกขั้นตอนแบบฟอร์ม',
    export: 'รวมและดาวน์โหลด PDF',
    exporting: 'กำลังรวมเอกสาร…',
    exportSuccess: 'รวมและดาวน์โหลด PDF เรียบร้อยแล้ว',
    exportError: 'รวม PDF ไม่สำเร็จ ตรวจสอบไฟล์แนบแล้วลองอีกครั้ง',
    reset: 'ล้างข้อมูล',
    actions: 'ตัวเลือกเพิ่มเติม',
    confirmResetTitle: 'ล้างข้อมูลสมัครฝึกงานทั้งหมด?',
    confirmReset: 'ล้างข้อมูลสมัครฝึกงานและไฟล์แนบทั้งหมดในอุปกรณ์นี้หรือไม่? ข้อมูล CV, Resume และ Portfolio เดิมจะยังอยู่ครบ',
    cancel: 'ยกเลิก',
    confirmResetAction: 'ล้างข้อมูล',
    backHome: 'กลับหน้าแรก',
    activitiesWord: 'กิจกรรม',
    skillsWord: 'ทักษะ',
    inPdfCountNote: (shown, total) => `${shown}/${total} ใน PDF`,
  },
  en: {
    title: 'Student internship CV',
    steps: ['Student details', 'Education', 'Activities & skills', 'Review & Export'],
    stepHeadings: ['Student details', 'Education', 'Activities, skills & references', 'Review & Export'],
    stepSubtitles: [
      'Enter your personal details and portrait for page 1 of the university form.',
      'Add your high school and current university education details.',
      'The 1-page university PDF displays the first 3 activities and 3 skills.',
      'Attach your PDF documents and review everything before combining.',
    ],
    addressSection: 'Addresses',
    contactSection: 'Contact & interests',
    highSchoolSection: 'High school',
    universitySection: 'Current university',
    activitiesSection: 'Activities and training',
    skillsSection: 'Skills',
    referencesSection: 'References',
    attachmentsSection: 'Attachments',
    reviewSection: 'Review summary',
    reviewContact: 'Phone / Email',
    reviewFacultyMajor: 'Faculty / Major',
    reviewYearGpa: 'Year / GPA',
    reviewPdfItems: 'Included in PDF',
    fullName: 'Full name',
    studentId: 'Student ID',
    age: 'Age',
    nickname: 'Nickname',
    nationality: 'Nationality',
    religion: 'Religion',
    phone: 'Phone',
    email: 'Email',
    lineId: 'Line ID',
    permanentAddress: 'Permanent address',
    currentAddress: 'Current address',
    currentAddressPlaceholder: 'House no., street, subdistrict, district, province, postal code',
    sameAsPermanent: 'Same as permanent address',
    addressCopied: 'Copied permanent address',
    hobbies: 'Hobbies / interests',
    photo: 'Student photo',
    uploadPhoto: 'Upload photo',
    replacePhoto: 'Replace photo',
    removePhoto: 'Remove',
    photoHint: 'Automatically resized (max 480px) and stored only in this browser.',
    photoInvalid: 'Please choose an image file (JPG, PNG, or WebP).',
    photoReadError: 'Could not load this image. Please try another file.',
    photoRemoved: 'Photo removed',
    noPhoto: 'Photo',
    highSchool: 'Previous school',
    highSchoolYear: 'Graduation year',
    highSchoolDistrict: 'District',
    highSchoolProvince: 'Province',
    highSchoolPlan: 'Study plan',
    university: 'University',
    faculty: 'Faculty',
    major: 'Major',
    yearLevel: 'Year level',
    gpa: 'Cumulative GPA',
    activity: 'Activity / training name',
    details: 'Details or role',
    year: 'Year',
    skill: 'Skill',
    evidence: 'Example of use (optional)',
    evidencePlaceholder: 'e.g. Used in a course project or student club',
    skillHelp: 'No self-rating needed. List skills you can back up with an example.',
    pdfLimitHintActivities: 'Only the first 3 filled activities appear on the 1-page PDF.',
    pdfLimitHintSkills: 'Only the first 3 filled skills appear on the 1-page PDF.',
    pdfOverflowActivities: (extra) => `More than 3 activities entered — ${extra} extra item(s) will not appear on the 1-page PDF.`,
    pdfOverflowSkills: (extra) => `More than 3 skills entered — ${extra} extra item(s) will not appear on the 1-page PDF.`,
    previewOverflowTitle: '1-page PDF limit',
    previewOverflowSummary: (actExtra, skillExtra) => {
      const parts = [];
      if (actExtra > 0) parts.push(`${actExtra} activit${actExtra === 1 ? 'y' : 'ies'}`);
      if (skillExtra > 0) parts.push(`${skillExtra} skill${skillExtra === 1 ? '' : 's'}`);
      return `${parts.join(' and ')} omitted from page 1 (university form renders 3 items per section).`;
    },
    inPdfBadge: (rank) => `#${rank} in PDF`,
    notInPdfBadge: 'Not in PDF',
    itemIndexBadge: (index) => `#${index}`,
    advisor: 'Academic advisor',
    guardian: 'Guardian',
    referenceName: 'Full name',
    relationship: 'Relationship',
    referencePhone: 'Phone',
    referenceAddress: 'Address',
    thaiTranscriptLabel: 'Thai transcript',
    englishTranscriptLabel: 'English transcript',
    certificatesLabel: 'Certificates',
    badgeRequired: 'Required',
    badgeAttached: 'Attached',
    badgeOptional: 'Optional',
    dropHintSingle: 'Drag and drop a PDF here, or click to browse (<= 15 MB)',
    dropHintMultiple: 'Drag and drop one or more PDFs here, or click to browse (<= 15 MB each)',
    upload: 'Choose PDF',
    add: 'Add item',
    remove: 'Remove',
    removeActivityAria: (index) => `Remove activity ${index}`,
    removeSkillAria: (index) => `Remove skill ${index}`,
    removeFileAria: (name) => `Remove file ${name}`,
    pagesUnit: (count) => `${count} p.`,
    totalPdfPages: (count) => `Combined PDF will have ${count} page${count === 1 ? '' : 's'} (including 1-page CV)`,
    fullNameRequired: 'Please enter your full name before downloading.',
    required: 'Attach a Thai transcript PDF before combining documents.',
    missingChecklistTitle: 'Required before downloading PDF',
    goToFullName: 'Go to full name',
    goToTranscript: 'Go to Thai transcript',
    notPdfError: 'Only PDF (.pdf) files are supported.',
    badFile: 'Could not read this PDF. Choose a valid, unlocked file.',
    tooLarge: 'Each file must be 15 MB or smaller.',
    storageError: 'Could not save this file in browser storage. Check available space and try again.',
    saved: 'Saved on this device',
    privacy: 'Your information and documents stay in this browser. Nothing is uploaded.',
    back: 'Back',
    next: 'Continue',
    preview: 'Preview',
    closePreview: 'Close preview',
    previewPageLabel: 'Page 1 · A4',
    previewSubheading: 'Transcripts and certificates follow this page in the downloaded PDF.',
    previewEmptyHint: 'Fill in Step 1 to see your university CV here',
    zoomFit: 'Fit',
    zoomActual: '100%',
    zoomControlsAria: 'Preview zoom controls',
    stepNavAria: 'Form steps',
    export: 'Combine & Download PDF',
    exporting: 'Combining documents…',
    exportSuccess: 'Combined PDF downloaded.',
    exportError: 'Could not combine the PDFs. Check the attachments and try again.',
    reset: 'Start over',
    actions: 'More actions',
    confirmResetTitle: 'Reset internship CV?',
    confirmReset: 'Clear this internship CV and its local attachments? Your other CV, Resume, and Portfolio drafts will stay intact.',
    cancel: 'Cancel',
    confirmResetAction: 'Clear draft',
    backHome: 'Back to home',
    activitiesWord: 'activities',
    skillsWord: 'skills',
    inPdfCountNote: (shown, total) => `${shown}/${total} in PDF`,
  },
};

const inputProps = { fullWidth: true, size: 'small', className: 'student-field' };

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isPdfFile(file) {
  return Boolean(file && (file.type === 'application/pdf' || (file.name || '').toLowerCase().endsWith('.pdf')));
}

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('invalid_type'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        try {
          const maxSide = Math.max(image.width || 1, image.height || 1);
          const scale = Math.min(1, PHOTO_MAX_DIMENSION / maxSide);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round((image.width || 1) * scale));
          canvas.height = Math.max(1, Math.round((image.height || 1) * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('read_failed'));
            return;
          }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', PHOTO_JPEG_QUALITY));
        } catch {
          reject(new Error('read_failed'));
        }
      };
      image.onerror = () => reject(new Error('read_failed'));
      image.src = reader.result;
    };
    reader.onerror = () => reject(new Error('read_failed'));
    reader.readAsDataURL(file);
  });
}

function FileSlot({
  id,
  label,
  required = false,
  multiple = false,
  files = [],
  onUpload,
  onRemove,
  slotError = '',
  highlighted = false,
  dropzoneRef = null,
  uploadButtonRef = null,
  text,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const hasFiles = files.length > 0;
  const hasIssue = Boolean(slotError || (required && highlighted && !hasFiles));

  const handleContainerClick = (event) => {
    if (event.target.closest('button, a, input, [role="button"]')) return;
    fileInputRef.current?.click();
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(event.dataTransfer?.files || []);
    if (!droppedFiles.length) return;
    if (multiple) {
      droppedFiles.forEach((file) => onUpload(file));
    } else {
      onUpload(droppedFiles[0]);
    }
  };

  const chipStyles = required
    ? hasFiles
      ? { label: text.badgeAttached, bg: PINE_TINT, color: PINE, border: PINE_BORDER }
      : highlighted
        ? { label: text.badgeRequired, bg: DANGER_BG, color: DANGER_INK, border: DANGER_BORDER }
        : { label: text.badgeRequired, bg: WARNING_BG, color: WARNING_INK, border: WARNING_BORDER }
    : hasFiles
      ? { label: text.badgeAttached, bg: PINE_TINT, color: PINE, border: PINE_BORDER }
      : { label: text.badgeOptional, bg: '#F1F2F4', color: INK_MUTED, border: HAIRLINE };

  return (
    <Box
      component="div"
      id={id}
      ref={dropzoneRef}
      className={`student-upload-slot dropzone-slot ${isDragging ? 'is-dragging' : ''}`}
      onClick={handleContainerClick}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-invalid={hasIssue}
      sx={{
        '&.student-upload-slot': {
          px: 1.75,
          py: 1.25,
          borderRadius: '10px',
          border: isDragging || !hasFiles ? '1.5px dashed' : '1px solid',
          borderColor: isDragging
            ? PINE
            : hasIssue
              ? DANGER_INK
              : hasFiles
                ? PINE_BORDER
                : INPUT_BORDER,
          backgroundColor: isDragging
            ? PINE_TINT
            : hasIssue
              ? DANGER_BG
              : hasFiles
                ? '#FFFFFF'
                : '#FBFBFC',
          cursor: 'pointer',
          transition: 'border-color 150ms ease, background-color 150ms ease',
          '&:hover': {
            borderColor: hasIssue ? DANGER_INK : PINE,
            backgroundColor: isDragging ? PINE_TINT : hasIssue ? DANGER_BG : '#FFFFFF',
          },
          '&:focus-within': {
            outline: `2px solid ${PINE}`,
            outlineOffset: '2px',
          },
        },
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={(event) => {
          const selected = Array.from(event.target.files || []);
          selected.forEach((file) => onUpload(file));
          event.target.value = '';
        }}
      />
      <div className="student-upload-head">
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, minWidth: 0 }}>
          <Typography component="h3" sx={{ m: 0, fontSize: '0.92rem', fontWeight: 650, color: INK }}>
            {label}
          </Typography>
          <Chip
            size="small"
            label={chipStyles.label}
            sx={{
              height: 22,
              fontSize: '0.72rem',
              fontWeight: 600,
              borderRadius: '999px',
              backgroundColor: chipStyles.bg,
              color: chipStyles.color,
              border: `1px solid ${chipStyles.border}`,
              '& .MuiChip-label': { px: 1 },
            }}
          />
        </Box>
        <Button
          ref={uploadButtonRef}
          type="button"
          size="small"
          variant="outlined"
          startIcon={<CloudUpload fontSize="small" />}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            minHeight: 36,
            px: 1.5,
            flexShrink: 0,
            borderRadius: '8px',
            borderColor: INPUT_BORDER,
            color: INK,
            backgroundColor: '#FFFFFF',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              borderColor: PINE,
              backgroundColor: PINE_TINT,
              color: PINE,
            },
            '@media (max-width: 720px)': { minHeight: 44 },
          }}
        >
          {text.upload}
        </Button>
      </div>

      <Typography
        variant="caption"
        sx={{ display: 'block', mt: 0.5, color: INK_MUTED, fontSize: '0.76rem', lineHeight: 1.4 }}
      >
        {multiple ? text.dropHintMultiple : text.dropHintSingle}
      </Typography>

      {slotError && (
        <Alert
          severity="error"
          role="alert"
          sx={{
            mt: 1.25,
            py: 0.25,
            fontSize: '0.82rem',
            borderRadius: '8px',
            border: `1px solid ${DANGER_BORDER}`,
          }}
        >
          {slotError}
        </Alert>
      )}

      {files.length > 0 && (
        <Box sx={{ mt: 1.25, borderTop: `1px solid ${HAIRLINE}` }}>
          {files.map((item, index) => {
            const sizeText = formatFileSize(item.size);
            const metaParts = [sizeText, item.pages ? text.pagesUnit(item.pages) : ''].filter(Boolean).join(' · ');
            return (
              <Box
                className="student-file-row"
                key={item.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  mt: 0,
                  py: 0.75,
                  borderBottom: index < files.length - 1 ? `1px solid ${HAIRLINE}` : 'none',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                  <DescriptionOutlined fontSize="small" sx={{ color: PINE, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      component="span"
                      title={item.name}
                      sx={{
                        display: 'block',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: INK,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.name}
                    </Typography>
                    {metaParts && (
                      <Typography
                        component="span"
                        sx={{
                          display: 'block',
                          fontSize: '0.74rem',
                          color: INK_MUTED,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {metaParts}
                      </Typography>
                    )}
                  </Box>
                </Box>
                <IconButton
                  aria-label={text.removeFileAria(item.name)}
                  onClick={() => onRemove(item, index)}
                  sx={{
                    minWidth: 44,
                    minHeight: 44,
                    borderRadius: '8px',
                    color: INK_MUTED,
                    '&:hover': { color: DANGER_INK, backgroundColor: DANGER_BG },
                  }}
                >
                  <Close fontSize="small" />
                </IconButton>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export default function StudentInternshipWizard({ data, setData, onBack, onReset }) {
  const { language, setLanguage } = useLanguage();
  const text = copy[language] || copy.en;

  const [step, setStep] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [zoomMode, setZoomMode] = useState('fit');
  const [exporting, setExporting] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [slotErrors, setSlotErrors] = useState({ thaiTranscript: '', englishTranscript: '', certificates: '' });
  const [attemptedExport, setAttemptedExport] = useState(false);
  const [touchedName, setTouchedName] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [overflowAnchor, setOverflowAnchor] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [stageSize, setStageSize] = useState({ width: A4_WIDTH, height: 0 });
  const [paperHeight, setPaperHeight] = useState(A4_MIN_HEIGHT);

  const editorRef = useRef(null);
  const fullNameInputRef = useRef(null);
  const photoInputRef = useRef(null);
  const thaiTranscriptSlotRef = useRef(null);
  const thaiTranscriptButtonRef = useRef(null);
  const pendingFocusRef = useRef(null);
  const previewStageRef = useRef(null);
  const paperRef = useRef(null);

  const steps = useMemo(() => text.steps, [text]);
  const p = data.personal || {};
  const e = data.education || {};
  const attachments = data.attachments || {};

  const showToast = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeToast = (_, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar((current) => ({ ...current, open: false }));
  };

  useEffect(() => {
    const target = pendingFocusRef.current;
    if (target === 'fullName' && step === 0) {
      pendingFocusRef.current = null;
      requestAnimationFrame(() => {
        fullNameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        fullNameInputRef.current?.focus();
      });
      return;
    }
    if (target === 'thaiTranscript' && step === 3) {
      pendingFocusRef.current = null;
      requestAnimationFrame(() => {
        thaiTranscriptSlotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        thaiTranscriptButtonRef.current?.focus();
      });
      return;
    }
    if (editorRef.current) {
      editorRef.current.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    window.scrollTo(0, 0);
  }, [step]);

  useEffect(() => {
    const stageEl = previewStageRef.current;
    if (!stageEl) return undefined;

    const measureStage = () => {
      const nextWidth = stageEl.clientWidth;
      const nextHeight = stageEl.clientHeight;
      if (nextWidth > 0 || nextHeight > 0) {
        setStageSize((current) => ({
          width: nextWidth > 0 ? nextWidth : current.width,
          height: nextHeight > 0 ? nextHeight : current.height,
        }));
      }
    };
    measureStage();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureStage);
      return () => window.removeEventListener('resize', measureStage);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect?.width || stageEl.clientWidth;
        const height = entry.contentRect?.height || stageEl.clientHeight;
        if (width > 0 || height > 0) {
          setStageSize((current) => ({
            width: width > 0 ? width : current.width,
            height: height > 0 ? height : current.height,
          }));
        }
      }
    });
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, [previewOpen]);

  useEffect(() => {
    const paperEl = paperRef.current;
    if (!paperEl) return undefined;

    const measurePaper = () => {
      const nextHeight = paperEl.scrollHeight || A4_MIN_HEIGHT;
      if (nextHeight > 0) setPaperHeight(nextHeight);
    };
    measurePaper();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => measurePaper());
    observer.observe(paperEl);
    return () => observer.disconnect();
  }, [data, previewOpen]);

  const setGroup = (group, key, value) =>
    setData((current) => ({ ...current, [group]: { ...(current[group] || {}), [key]: value } }));

  const updateList = (name, id, key, value) =>
    setData((current) => ({
      ...current,
      [name]: (current[name] || []).map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    }));

  const addList = (name, initial) =>
    setData((current) => ({
      ...current,
      [name]: [...(current[name] || []), { id: crypto.randomUUID(), ...initial }],
    }));

  const removeList = (name, id) =>
    setData((current) => ({
      ...current,
      [name]: (current[name] || []).filter((item) => item.id !== id),
    }));

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    setPhotoError('');
    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      setGroup('personal', 'photoUrl', compressedDataUrl);
    } catch (cause) {
      const message = cause?.message === 'invalid_type' ? text.photoInvalid : text.photoReadError;
      setPhotoError(message);
      showToast(message, 'error');
    }
  };

  const handleRemovePhoto = () => {
    setGroup('personal', 'photoUrl', '');
    setPhotoError('');
    showToast(text.photoRemoved, 'info');
  };

  const handleCopyPermanentAddress = () => {
    const permanent = (p.permanentAddress || '').trim();
    if (!permanent) return;
    setGroup('personal', 'currentAddress', p.permanentAddress || '');
    showToast(text.addressCopied, 'success');
  };

  const uploadOne = async (file, key, append = false) => {
    if (!file) return;
    setSlotErrors((current) => ({ ...current, [key]: '' }));

    if (!isPdfFile(file)) {
      setSlotErrors((current) => ({ ...current, [key]: text.notPdfError }));
      showToast(text.notPdfError, 'error');
      return;
    }
    if (file.size > MAX_PDF_SIZE_BYTES) {
      setSlotErrors((current) => ({ ...current, [key]: text.tooLarge }));
      showToast(text.tooLarge, 'error');
      return;
    }

    try {
      const metadata = await saveStudentPdf(file);
      if (append) {
        setData((current) => ({
          ...current,
          attachments: {
            ...(current.attachments || {}),
            [key]: [...(current.attachments?.[key] || []), metadata],
          },
        }));
      } else {
        const prior = data.attachments?.[key];
        if (prior?.id) {
          await removeStudentAttachment(prior.id).catch(() => {});
        }
        setData((current) => ({
          ...current,
          attachments: { ...(current.attachments || {}), [key]: metadata },
        }));
      }
    } catch (cause) {
      const message = cause?.message || '';
      const storageFailure = /IndexedDB|local attachment storage|quota/i.test(message);
      const userMessage = message.includes('15 MB')
        ? text.tooLarge
        : message.includes('PDF file')
          ? text.notPdfError
          : storageFailure
            ? text.storageError
            : text.badFile;
      setSlotErrors((current) => ({ ...current, [key]: userMessage }));
      showToast(userMessage, 'error');
    }
  };

  const removeFile = async (key, item, index) => {
    setSlotErrors((current) => ({ ...current, [key]: '' }));
    try {
      if (item?.id) await removeStudentAttachment(item.id);
    } catch {
      showToast(text.storageError, 'warning');
    }
    setData((current) => ({
      ...current,
      attachments: {
        ...(current.attachments || {}),
        [key]: Array.isArray(current.attachments?.[key])
          ? current.attachments[key].filter((_, i) => i !== index)
          : null,
      },
    }));
  };

  const focusFullName = () => {
    setTouchedName(true);
    if (step === 0) {
      fullNameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      fullNameInputRef.current?.focus();
    } else {
      pendingFocusRef.current = 'fullName';
      setStep(0);
    }
  };

  const focusThaiTranscript = () => {
    if (step === 3) {
      thaiTranscriptSlotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      thaiTranscriptButtonRef.current?.focus();
    } else {
      pendingFocusRef.current = 'thaiTranscript';
      setStep(3);
    }
  };

  const handleExport = async () => {
    setAttemptedExport(true);
    const hasName = Boolean((p.fullName || '').trim());
    if (!hasName) {
      setTouchedName(true);
      showToast(text.fullNameRequired, 'warning');
      focusFullName();
      return;
    }

    if (!attachments.thaiTranscript?.id) {
      setSlotErrors((current) => ({ ...current, thaiTranscript: text.required }));
      showToast(text.required, 'warning');
      focusThaiTranscript();
      return;
    }

    setSlotErrors((current) => ({ ...current, thaiTranscript: '' }));
    setExporting(true);
    try {
      const [{ PDFDocument }, { pdf }, { default: StudentInternshipDocument }] = await Promise.all([
        import('pdf-lib'),
        import('@react-pdf/renderer'),
        import('./StudentInternshipDocument'),
      ]);
      const coverBlob = await pdf(<StudentInternshipDocument data={data} />).toBlob();
      const merged = await PDFDocument.load(await coverBlob.arrayBuffer());
      const ordered = [
        attachments.thaiTranscript,
        attachments.englishTranscript,
        ...(attachments.certificates || []),
      ].filter(Boolean);
      for (const meta of ordered) {
        const record = await getStudentPdf(meta.id);
        if (!record?.blob) throw new Error('An attachment is missing from local storage.');
        const source = await PDFDocument.load(await record.blob.arrayBuffer());
        const pages = await merged.copyPages(source, source.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }
      const bytes = await merged.save();
      const output = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(output);
      const link = document.createElement('a');
      link.href = url;
      const safeName = (p.fullName || 'student-internship-cv')
        .trim()
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
        .replace(/\s+/g, '_');
      link.download = `${safeName}_internship.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast(text.exportSuccess, 'success');
    } catch (cause) {
      console.error('Student CV export failed:', cause);
      showToast(text.exportError, 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmReset = () => {
    setResetDialogOpen(false);
    setAttemptedExport(false);
    setTouchedName(false);
    setPhotoError('');
    setSlotErrors({ thaiTranscript: '', englishTranscript: '', certificates: '' });
    onReset();
  };

  // Match StudentInternshipDocument.jsx exact filters & 3-item slices
  const allActivities = data.activities || [];
  const allFilledActivities = allActivities.filter((item) => item.title || item.details);
  const activities = allFilledActivities.slice(0, MAX_PDF_ACTIVITIES);
  const extraActivitiesCount = Math.max(0, allFilledActivities.length - MAX_PDF_ACTIVITIES);
  const activityRankById = new Map(allFilledActivities.map((item, idx) => [item.id, idx + 1]));

  const allSkills = data.skills || [];
  const allFilledSkills = allSkills.filter((item) => item.name);
  const skills = allFilledSkills.slice(0, MAX_PDF_SKILLS);
  const extraSkillsCount = Math.max(0, allFilledSkills.length - MAX_PDF_SKILLS);
  const skillRankById = new Map(allFilledSkills.map((item, idx) => [item.id, idx + 1]));

  const references = (data.references || [])
    .filter((item) => [item.name, item.relationship, item.phone, item.address].some(Boolean))
    .slice(0, 2);

  const hasFullName = Boolean((p.fullName || '').trim());
  const hasThaiTranscript = Boolean(attachments.thaiTranscript?.id);
  const showFullNameError = !hasFullName && (touchedName || attemptedExport);

  const stepCompletion = [
    Boolean(hasFullName || p.studentId?.trim() || p.phone?.trim() || p.email?.trim() || p.photoUrl),
    Boolean(e.university?.trim() || e.faculty?.trim() || e.major?.trim() || e.highSchool?.trim()),
    Boolean(allFilledActivities.length > 0 || allFilledSkills.length > 0 || references.length > 0),
    hasThaiTranscript,
  ];
  const progressPercent = Math.round(((step + 1) / steps.length) * 100);

  const attachedFilesList = [
    attachments.thaiTranscript,
    attachments.englishTranscript,
    ...(attachments.certificates || []),
  ].filter(Boolean);
  const totalPages = 1 + attachedFilesList.reduce((sum, item) => sum + (Number(item.pages) || 0), 0);

  const renderField = (group, name, props = {}) => (
    <TextField
      {...inputProps}
      label={text[name]}
      value={data[group]?.[name] || ''}
      onChange={(event) => setGroup(group, name, event.target.value)}
      {...props}
    />
  );

  const activityBlock = (
    <div className="student-stack">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: INK_MUTED }}>
        <InfoOutlined sx={{ fontSize: 15, flexShrink: 0 }} />
        <Typography variant="caption" sx={{ fontSize: '0.8rem', lineHeight: 1.45, color: INK_MUTED }}>
          {text.pdfLimitHintActivities}
        </Typography>
      </Box>

      {(extraActivitiesCount > 0 || allActivities.length > MAX_PDF_ACTIVITIES) && (
        <Alert
          severity="warning"
          sx={{
            py: 0.5,
            fontSize: '0.82rem',
            borderRadius: '8px',
            backgroundColor: WARNING_BG,
            color: WARNING_INK,
            border: `1px solid ${WARNING_BORDER}`,
            '& .MuiAlert-icon': { color: WARNING_INK },
          }}
        >
          {text.pdfOverflowActivities(
            extraActivitiesCount > 0 ? extraActivitiesCount : allActivities.length - MAX_PDF_ACTIVITIES
          )}
        </Alert>
      )}

      <Box sx={{ borderTop: `1px solid ${HAIRLINE}` }}>
        {allActivities.map((item, index) => {
          const pdfRank = activityRankById.get(item.id);
          const isExcluded = (pdfRank && pdfRank > MAX_PDF_ACTIVITIES)
            || (!pdfRank && allFilledActivities.length >= MAX_PDF_ACTIVITIES && index >= MAX_PDF_ACTIVITIES);
          const isIncluded = Boolean(pdfRank && pdfRank <= MAX_PDF_ACTIVITIES);

          return (
            <Box
              className="student-repeater"
              key={item.id}
              sx={{
                '&.student-repeater': {
                  display: 'block',
                  py: 2,
                  px: isExcluded ? 1.5 : 0,
                  my: isExcluded ? 1 : 0,
                  borderRadius: isExcluded ? '8px' : 0,
                  border: isExcluded ? `1px solid ${WARNING_BORDER}` : 'none',
                  borderBottom: isExcluded ? `1px solid ${WARNING_BORDER}` : `1px solid ${HAIRLINE}`,
                  backgroundColor: isExcluded ? WARNING_BG : 'transparent',
                },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.25 }}>
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      height: 22,
                      px: 1,
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      backgroundColor: isIncluded ? PINE_TINT : isExcluded ? '#FFFFFF' : '#F1F2F4',
                      color: isIncluded ? PINE : isExcluded ? WARNING_INK : INK_MUTED,
                      border: '1px solid',
                      borderColor: isIncluded ? PINE_BORDER : isExcluded ? WARNING_BORDER : HAIRLINE,
                    }}
                  >
                    {isIncluded
                      ? text.inPdfBadge(pdfRank)
                      : isExcluded
                        ? text.notInPdfBadge
                        : text.itemIndexBadge(index + 1)}
                  </Box>
                  {allActivities.length > 1 && (
                    <Button
                      size="small"
                      color="inherit"
                      startIcon={<DeleteOutlined fontSize="small" />}
                      aria-label={text.removeActivityAria(index + 1)}
                      onClick={() => removeList('activities', item.id)}
                      sx={{
                        minHeight: 36,
                        px: 1,
                        borderRadius: '8px',
                        color: INK_MUTED,
                        textTransform: 'none',
                        fontSize: '0.8rem',
                        '&:hover': { color: DANGER_INK, backgroundColor: DANGER_BG },
                        '@media (max-width: 720px)': { minHeight: 44 },
                      }}
                    >
                      {text.remove}
                    </Button>
                  )}
                </Box>
                <div className="student-repeater-fields">
                  <TextField
                    {...inputProps}
                    label={text.activity}
                    value={item.title || ''}
                    onChange={(event) => updateList('activities', item.id, 'title', event.target.value)}
                  />
                  <TextField
                    {...inputProps}
                    label={text.year}
                    value={item.year || ''}
                    onChange={(event) => updateList('activities', item.id, 'year', event.target.value)}
                  />
                  <TextField
                    {...inputProps}
                    label={text.details}
                    value={item.details || ''}
                    multiline
                    minRows={2}
                    onChange={(event) => updateList('activities', item.id, 'details', event.target.value)}
                  />
                </div>
              </Box>
            </Box>
          );
        })}
      </Box>

      <Button
        startIcon={<Add fontSize="small" />}
        className="student-add"
        onClick={() => addList('activities', { title: '', details: '', year: '' })}
        sx={{
          alignSelf: 'flex-start',
          minHeight: 40,
          px: 1.5,
          borderRadius: '8px',
          color: `${PINE} !important`,
          fontWeight: 600,
          textTransform: 'none',
          '&:hover': { backgroundColor: PINE_TINT },
          '@media (max-width: 720px)': { minHeight: 44 },
        }}
      >
        {text.add}
      </Button>
    </div>
  );

  const skillBlock = (
    <div className="student-stack student-skill-stack">
      <Typography className="student-skill-help" sx={{ color: INK_SECONDARY, fontSize: '0.84rem', lineHeight: 1.5 }}>
        {text.skillHelp}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: INK_MUTED }}>
        <InfoOutlined sx={{ fontSize: 15, flexShrink: 0 }} />
        <Typography variant="caption" sx={{ fontSize: '0.8rem', lineHeight: 1.45, color: INK_MUTED }}>
          {text.pdfLimitHintSkills}
        </Typography>
      </Box>

      {(extraSkillsCount > 0 || allSkills.length > MAX_PDF_SKILLS) && (
        <Alert
          severity="warning"
          sx={{
            py: 0.5,
            fontSize: '0.82rem',
            borderRadius: '8px',
            backgroundColor: WARNING_BG,
            color: WARNING_INK,
            border: `1px solid ${WARNING_BORDER}`,
            '& .MuiAlert-icon': { color: WARNING_INK },
          }}
        >
          {text.pdfOverflowSkills(
            extraSkillsCount > 0 ? extraSkillsCount : allSkills.length - MAX_PDF_SKILLS
          )}
        </Alert>
      )}

      <Box sx={{ borderTop: `1px solid ${HAIRLINE}` }}>
        {allSkills.map((item, index) => {
          const pdfRank = skillRankById.get(item.id);
          const isExcluded = (pdfRank && pdfRank > MAX_PDF_SKILLS)
            || (!pdfRank && allFilledSkills.length >= MAX_PDF_SKILLS && index >= MAX_PDF_SKILLS);
          const isIncluded = Boolean(pdfRank && pdfRank <= MAX_PDF_SKILLS);

          return (
            <Box
              className="student-skill-item"
              key={item.id}
              sx={{
                '&.student-skill-item': {
                  py: 2,
                  px: isExcluded ? 1.5 : 0,
                  my: isExcluded ? 1 : 0,
                  borderRadius: isExcluded ? '8px' : 0,
                  border: isExcluded ? `1px solid ${WARNING_BORDER}` : 'none',
                  borderBottom: isExcluded ? `1px solid ${WARNING_BORDER}` : `1px solid ${HAIRLINE}`,
                  backgroundColor: isExcluded ? WARNING_BG : 'transparent',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.25 }}>
                <Box
                  component="span"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    height: 22,
                    px: 1,
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    backgroundColor: isIncluded ? PINE_TINT : isExcluded ? '#FFFFFF' : '#F1F2F4',
                    color: isIncluded ? PINE : isExcluded ? WARNING_INK : INK_MUTED,
                    border: '1px solid',
                    borderColor: isIncluded ? PINE_BORDER : isExcluded ? WARNING_BORDER : HAIRLINE,
                  }}
                >
                  {isIncluded
                    ? text.inPdfBadge(pdfRank)
                    : isExcluded
                      ? text.notInPdfBadge
                      : text.itemIndexBadge(index + 1)}
                </Box>
                {allSkills.length > 1 && (
                  <IconButton
                    aria-label={text.removeSkillAria(index + 1)}
                    onClick={() => removeList('skills', item.id)}
                    sx={{
                      minWidth: 40,
                      minHeight: 40,
                      borderRadius: '8px',
                      color: INK_MUTED,
                      '&:hover': { color: DANGER_INK, backgroundColor: DANGER_BG },
                      '@media (max-width: 720px)': { minWidth: 44, minHeight: 44 },
                    }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                )}
              </Box>
              <Box
                className="student-repeater-fields student-skill-row"
                sx={{
                  '&.student-skill-row': {
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) minmax(160px, 0.9fr)' },
                    gap: 1.5,
                  },
                }}
              >
                <TextField
                  {...inputProps}
                  label={text.skill}
                  value={item.name || ''}
                  onChange={(event) => updateList('skills', item.id, 'name', event.target.value)}
                />
                <TextField
                  {...inputProps}
                  label={text.evidence}
                  placeholder={text.evidencePlaceholder}
                  value={item.evidence || ''}
                  onChange={(event) => updateList('skills', item.id, 'evidence', event.target.value)}
                />
              </Box>
            </Box>
          );
        })}
      </Box>

      <Button
        startIcon={<Add fontSize="small" />}
        className="student-add"
        onClick={() => addList('skills', { name: '', evidence: '' })}
        sx={{
          alignSelf: 'flex-start',
          minHeight: 40,
          px: 1.5,
          borderRadius: '8px',
          color: `${PINE} !important`,
          fontWeight: 600,
          textTransform: 'none',
          '&:hover': { backgroundColor: PINE_TINT },
          '@media (max-width: 720px)': { minHeight: 44 },
        }}
      >
        {text.add}
      </Button>
    </div>
  );

  const formStep = [
    <>
      <Box
        className="student-photo-control"
        sx={{
          '&.student-photo-control': {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            flexWrap: 'wrap',
            gap: 2.5,
            p: 0,
            pb: 3,
            mb: 3,
            border: 'none',
            borderBottom: `1px solid ${HAIRLINE}`,
            borderRadius: 0,
            backgroundColor: 'transparent',
          },
        }}
      >
        <Box
          className="student-photo-preview"
          sx={{
            width: 76,
            height: 96,
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
            overflow: 'hidden',
            borderRadius: '8px',
            border: `1px solid ${INPUT_BORDER}`,
            backgroundColor: SURFACE_SUBTLE,
            color: INK_MUTED,
            fontSize: '0.75rem',
            fontWeight: 500,
          }}
        >
          {p.photoUrl ? (
            <img src={p.photoUrl} alt={text.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span>{text.noPhoto}</span>
          )}
        </Box>
        <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
          <Typography component="h3" sx={{ m: 0, mb: 0.5, fontSize: '0.92rem', fontWeight: 650, color: INK }}>
            {text.photo}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 1 }}>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              style={{ display: 'none' }}
              onChange={(event) => {
                handlePhotoUpload(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<PhotoCamera fontSize="small" />}
              onClick={() => photoInputRef.current?.click()}
              sx={{
                minHeight: 40,
                px: 1.75,
                borderRadius: '8px',
                borderColor: INPUT_BORDER,
                color: INK,
                backgroundColor: '#FFFFFF',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { borderColor: PINE, backgroundColor: PINE_TINT, color: PINE },
                '@media (max-width: 720px)': { minHeight: 44 },
              }}
            >
              {p.photoUrl ? text.replacePhoto : text.uploadPhoto}
            </Button>
            {p.photoUrl && (
              <Button
                type="button"
                size="small"
                variant="text"
                startIcon={<DeleteOutlined fontSize="small" />}
                aria-label={text.removePhoto}
                onClick={handleRemovePhoto}
                sx={{
                  minHeight: 40,
                  px: 1.25,
                  borderRadius: '8px',
                  color: DANGER_INK,
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { backgroundColor: DANGER_BG },
                  '@media (max-width: 720px)': { minHeight: 44 },
                }}
              >
                {text.removePhoto}
              </Button>
            )}
          </Box>
          <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: INK_MUTED, fontSize: '0.78rem', lineHeight: 1.45 }}>
            {text.photoHint}
          </Typography>
          {photoError && (
            <Alert severity="error" role="alert" sx={{ mt: 1.25, py: 0.25, fontSize: '0.82rem', borderRadius: '8px' }}>
              {photoError}
            </Alert>
          )}
        </Box>
      </Box>

      <div className="student-form-grid">
        {renderField('personal', 'fullName', {
          required: true,
          inputRef: fullNameInputRef,
          error: showFullNameError,
          helperText: showFullNameError ? text.fullNameRequired : undefined,
          onBlur: () => setTouchedName(true),
        })}
        {renderField('personal', 'studentId')}
        {renderField('personal', 'age')}
        {renderField('personal', 'nickname')}
        {renderField('personal', 'nationality')}
        {renderField('personal', 'religion')}
      </div>

      <Box sx={{ mt: 3.5, pt: 3, borderTop: `1px solid ${HAIRLINE}` }}>
        <Typography component="h3" sx={{ m: 0, mb: 2, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.addressSection}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {renderField('personal', 'permanentAddress', { multiline: true, minRows: 2 })}
          <Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1,
                mb: 0.75,
              }}
            >
              <Typography
                component="label"
                htmlFor="student-current-address"
                sx={{ fontSize: '0.84rem', fontWeight: 600, color: INK }}
              >
                {text.currentAddress}
              </Typography>
              <Button
                type="button"
                size="small"
                variant="text"
                startIcon={<ContentCopy sx={{ fontSize: 15 }} />}
                disabled={!(p.permanentAddress || '').trim()}
                onClick={handleCopyPermanentAddress}
                sx={{
                  minHeight: 36,
                  px: 1.25,
                  borderRadius: '8px',
                  color: PINE,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  '&:hover': { backgroundColor: PINE_TINT },
                  '&.Mui-disabled': { color: '#9AA3AF' },
                  '@media (max-width: 720px)': { minHeight: 44 },
                }}
              >
                {text.sameAsPermanent}
              </Button>
            </Box>
            {renderField('personal', 'currentAddress', {
              id: 'student-current-address',
              label: undefined,
              placeholder: text.currentAddressPlaceholder,
              multiline: true,
              minRows: 2,
            })}
          </Box>
        </Box>
      </Box>

      <Box sx={{ mt: 3.5, pt: 3, borderTop: `1px solid ${HAIRLINE}` }}>
        <Typography component="h3" sx={{ m: 0, mb: 2, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.contactSection}
        </Typography>
        <div className="student-form-grid">
          {renderField('personal', 'phone')}
          {renderField('personal', 'lineId')}
          <div className="student-field-wide">{renderField('personal', 'email', { type: 'email' })}</div>
          <div className="student-field-wide">{renderField('personal', 'hobbies')}</div>
        </div>
      </Box>
    </>,

    <>
      <Box>
        <Typography component="h3" sx={{ m: 0, mb: 2, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.highSchoolSection}
        </Typography>
        <div className="student-form-grid">
          {renderField('education', 'highSchool')}
          {renderField('education', 'highSchoolYear')}
          {renderField('education', 'highSchoolDistrict')}
          {renderField('education', 'highSchoolProvince')}
          <div className="student-field-wide">{renderField('education', 'highSchoolPlan')}</div>
        </div>
      </Box>

      <Box sx={{ mt: 3.5, pt: 3, borderTop: `1px solid ${HAIRLINE}` }}>
        <Typography component="h3" sx={{ m: 0, mb: 2, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.universitySection}
        </Typography>
        <div className="student-form-grid">
          {renderField('education', 'university')}
          {renderField('education', 'faculty')}
          {renderField('education', 'major')}
          {renderField('education', 'yearLevel')}
          {renderField('education', 'gpa')}
        </div>
      </Box>
    </>,

    <>
      <div className="student-section-block" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
        <Typography component="h3" sx={{ m: 0, mb: 1, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.activitiesSection}
        </Typography>
        {activityBlock}
      </div>
      <div className="student-section-block" style={{ borderTopColor: HAIRLINE }}>
        <Typography component="h3" sx={{ m: 0, mb: 1, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.skillsSection}
        </Typography>
        {skillBlock}
      </div>
      <div className="student-section-block" style={{ borderTopColor: HAIRLINE }}>
        <Typography component="h3" sx={{ m: 0, mb: 2, fontSize: '0.95rem', fontWeight: 700, color: INK }}>
          {text.referencesSection}
        </Typography>
        <div className="student-reference-grid">
          {(data.references || []).map((person, index) => (
            <div className="student-reference" key={person.id}>
              <Typography component="h4" sx={{ m: 0, mb: 0.5, fontSize: '0.88rem', fontWeight: 650, color: INK }}>
                {text[person.id] || (index === 0 ? text.advisor : text.guardian)}
              </Typography>
              {['name', 'relationship', 'phone', 'address'].map((key) => (
                <TextField
                  key={key}
                  {...inputProps}
                  label={
                    text[
                      {
                        name: 'referenceName',
                        relationship: 'relationship',
                        phone: 'referencePhone',
                        address: 'referenceAddress',
                      }[key]
                    ]
                  }
                  value={person[key] || ''}
                  onChange={(event) => updateList('references', person.id, key, event.target.value)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </>,

    <>
      <Box sx={{ mb: 0.5 }}>
        <Typography component="h3" sx={{ m: 0, mb: 0.5, fontSize: '0.94rem', fontWeight: 700, color: INK }}>
          {text.attachmentsSection}
        </Typography>
        <Typography variant="caption" sx={{ display: 'block', mb: 1.25, color: INK_MUTED, fontSize: '0.78rem', lineHeight: 1.45 }}>
          {text.privacy}
        </Typography>
        <Box className="student-uploads" sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <FileSlot
            id="student-slot-thai-transcript"
            label={text.thaiTranscriptLabel}
            required
            files={attachments.thaiTranscript ? [attachments.thaiTranscript] : []}
            onUpload={(file) => uploadOne(file, 'thaiTranscript', false)}
            onRemove={(item, index) => removeFile('thaiTranscript', item, index)}
            slotError={slotErrors.thaiTranscript}
            highlighted={attemptedExport && !hasThaiTranscript}
            dropzoneRef={thaiTranscriptSlotRef}
            uploadButtonRef={thaiTranscriptButtonRef}
            text={text}
          />
          <FileSlot
            id="student-slot-english-transcript"
            label={text.englishTranscriptLabel}
            files={attachments.englishTranscript ? [attachments.englishTranscript] : []}
            onUpload={(file) => uploadOne(file, 'englishTranscript', false)}
            onRemove={(item, index) => removeFile('englishTranscript', item, index)}
            slotError={slotErrors.englishTranscript}
            text={text}
          />
          <FileSlot
            id="student-slot-certificates"
            label={text.certificatesLabel}
            multiple
            files={attachments.certificates || []}
            onUpload={(file) => uploadOne(file, 'certificates', true)}
            onRemove={(item, index) => removeFile('certificates', item, index)}
            slotError={slotErrors.certificates}
            text={text}
          />
        </Box>
      </Box>

      <Box
        className="student-section-block"
        sx={{ mt: '20px !important', pt: '18px !important', borderTop: `1px solid ${HAIRLINE}` }}
      >
        <Typography component="h3" sx={{ m: 0, mb: 1.25, fontSize: '0.94rem', fontWeight: 700, color: INK }}>
          {text.reviewSection}
        </Typography>
        <Box
          className="student-review-grid"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
            gap: '10px 16px',
          }}
        >
          {[
            { label: text.fullName, value: (p.fullName || '').trim() || '—', strong: true },
            { label: text.university, value: (e.university || '').trim() || '—', strong: true },
            { label: text.studentId, value: (p.studentId || '').trim() || '—', tabular: true },
            {
              label: text.reviewFacultyMajor,
              value: [e.faculty, e.major].map((v) => (v || '').trim()).filter(Boolean).join(' · ') || '—',
            },
            {
              label: text.reviewContact,
              value: [p.phone, p.email].map((v) => (v || '').trim()).filter(Boolean).join(' · ') || '—',
              tabular: true,
            },
            {
              label: text.reviewYearGpa,
              value: [
                (e.yearLevel || '').trim(),
                (e.gpa || '').trim() ? `GPA ${(e.gpa || '').trim()}` : '',
              ].filter(Boolean).join(' · ') || '—',
              tabular: true,
            },
            {
              label: text.reviewPdfItems,
              value: `${
                extraActivitiesCount > 0
                  ? `${text.inPdfCountNote(activities.length, allFilledActivities.length)} ${text.activitiesWord}`
                  : `${allFilledActivities.length} ${text.activitiesWord}`
              } · ${
                extraSkillsCount > 0
                  ? `${text.inPdfCountNote(skills.length, allFilledSkills.length)} ${text.skillsWord}`
                  : `${allFilledSkills.length} ${text.skillsWord}`
              }`,
              tabular: true,
              wide: true,
            },
          ].map((item) => (
            <Box
              key={item.label}
              sx={{
                gridColumn: item.wide ? '1 / -1' : 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.25,
                minWidth: 0,
              }}
            >
              <Typography
                component="span"
                sx={{ fontSize: '0.72rem', fontWeight: 500, color: INK_MUTED, lineHeight: 1.3 }}
              >
                {item.label}
              </Typography>
              <Typography
                component="span"
                sx={{
                  fontSize: item.strong ? '0.88rem' : '0.83rem',
                  fontWeight: item.strong ? 650 : 500,
                  color: item.value === '—' ? INK_MUTED : INK,
                  fontVariantNumeric: item.tabular ? 'tabular-nums' : 'normal',
                  overflowWrap: 'anywhere',
                  lineHeight: 1.4,
                }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 1.25,
            color: INK_MUTED,
            fontSize: '0.78rem',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {text.totalPdfPages(totalPages)}
        </Typography>
      </Box>

      {(!hasFullName || !hasThaiTranscript) && (
        <Box
          role="region"
          aria-label={text.missingChecklistTitle}
          sx={{
            mt: 1.75,
            p: 1.5,
            borderRadius: '10px',
            border: `1px solid ${WARNING_BORDER}`,
            backgroundColor: WARNING_BG,
            color: WARNING_INK,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <ErrorOutlineOutlined sx={{ fontSize: 18, color: WARNING_INK, flexShrink: 0 }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.84rem', color: WARNING_INK }}>
              {text.missingChecklistTitle}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {!hasFullName && (
              <Button
                type="button"
                size="small"
                variant="outlined"
                onClick={focusFullName}
                sx={{
                  minHeight: 38,
                  px: 1.5,
                  borderRadius: '8px',
                  borderColor: WARNING_BORDER,
                  backgroundColor: '#FFFFFF',
                  color: WARNING_INK,
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { borderColor: WARNING_INK, backgroundColor: '#FFFDF9' },
                  '@media (max-width: 720px)': { minHeight: 44 },
                }}
              >
                {text.goToFullName}
              </Button>
            )}
            {!hasThaiTranscript && (
              <Button
                type="button"
                size="small"
                variant="outlined"
                onClick={focusThaiTranscript}
                sx={{
                  minHeight: 38,
                  px: 1.5,
                  borderRadius: '8px',
                  borderColor: WARNING_BORDER,
                  backgroundColor: '#FFFFFF',
                  color: WARNING_INK,
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { borderColor: WARNING_INK, backgroundColor: '#FFFDF9' },
                  '@media (max-width: 720px)': { minHeight: 44 },
                }}
              >
                {text.goToTranscript}
              </Button>
            )}
          </Box>
        </Box>
      )}

      <Button
        variant="contained"
        startIcon={<Download />}
        onClick={handleExport}
        disabled={exporting}
        className="student-export"
        sx={{
          width: '100%',
          minHeight: 46,
          mt: '18px !important',
          borderRadius: '10px',
          backgroundColor: `${PINE} !important`,
          color: '#FFFFFF !important',
          fontWeight: 700,
          fontSize: '0.92rem',
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': { backgroundColor: `${PINE_HOVER} !important`, boxShadow: 'none' },
          '&.Mui-disabled': { opacity: 0.6 },
        }}
      >
        {exporting ? text.exporting : text.export}
      </Button>
    </>,
  ][step];

  const personalRows = [
    [{ label: text.fullName, value: p.fullName }, { label: text.studentId, value: p.studentId }],
    [
      { label: text.age, value: p.age },
      { label: text.nickname, value: p.nickname },
      { label: text.nationality, value: p.nationality },
      { label: text.religion, value: p.religion },
    ],
    [{ label: text.permanentAddress, value: p.permanentAddress, wide: true }],
    [{ label: text.currentAddress, value: p.currentAddress, wide: true }],
    [{ label: text.phone, value: p.phone }, { label: text.lineId, value: p.lineId }],
    [{ label: text.email, value: p.email, wide: true }],
    [{ label: text.hobbies, value: p.hobbies, wide: true }],
  ].filter((fields) => fields.some((field) => field.value));

  const educationRows = [
    [{ label: text.highSchool, value: e.highSchool, long: true }, { label: text.highSchoolYear, value: e.highSchoolYear }],
    [
      { label: text.highSchoolDistrict, value: e.highSchoolDistrict },
      { label: text.highSchoolProvince, value: e.highSchoolProvince },
      { label: text.highSchoolPlan, value: e.highSchoolPlan },
    ],
    [{ label: text.yearLevel, value: e.yearLevel }, { label: text.university, value: e.university }],
    [
      { label: text.faculty, value: e.faculty },
      { label: text.major, value: e.major },
      { label: text.gpa, value: e.gpa },
    ],
  ].filter((fields) => fields.some((field) => field.value));

  const hasAnyPreviewContent = Boolean(
    p.photoUrl ||
    personalRows.length > 0 ||
    educationRows.length > 0 ||
    activities.length > 0 ||
    skills.length > 0 ||
    references.length > 0
  );

  const effectivePaperHeight = Math.max(A4_MIN_HEIGHT, paperHeight);
  const widthScale = stageSize.width > 0 ? Math.min(1, stageSize.width / A4_WIDTH) : 1;
  const reservedVerticalPx = (extraActivitiesCount > 0 || extraSkillsCount > 0) ? 104 : 44;
  const availableHeight = stageSize.height > reservedVerticalPx ? stageSize.height - reservedVerticalPx : 0;
  const maxHeightScale = availableHeight > 0 ? Math.min(1, availableHeight / effectivePaperHeight) : 1;
  const fitScale = Math.min(widthScale, Math.max(0.45, maxHeightScale));
  const activeScale = zoomMode === 'fit' ? fitScale : 1;
  const scaledWidth = Math.round(A4_WIDTH * activeScale);
  const scaledHeight = Math.round(effectivePaperHeight * activeScale);

  const preview = (
    <Box
      ref={previewStageRef}
      sx={{
        width: '100%',
        flex: 1,
        minHeight: 0,
        overflowX: zoomMode === 'actual' ? 'auto' : 'hidden',
        overflowY: zoomMode === 'actual' ? 'auto' : 'auto',
        pb: 1,
      }}
    >
      {(extraActivitiesCount > 0 || extraSkillsCount > 0) && (
        <Alert
          severity="info"
          sx={{
            mb: 1.5,
            py: 0.5,
            fontSize: '0.78rem',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            color: INK_SECONDARY,
            border: `1px solid ${HAIRLINE}`,
            '& .MuiAlert-icon': { color: PINE },
          }}
        >
          <strong>{text.previewOverflowTitle}:</strong>{' '}
          {text.previewOverflowSummary(extraActivitiesCount, extraSkillsCount)}
        </Alert>
      )}
      <Box
        sx={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
          mx: 'auto',
          position: 'relative',
        }}
      >
        <div
          ref={paperRef}
          className="student-paper"
          style={{
            width: `${A4_WIDTH}px`,
            maxWidth: 'none',
            minHeight: `${A4_MIN_HEIGHT}px`,
            padding: '25px 38px 28px',
            margin: 0,
            transform: `scale(${activeScale})`,
            transformOrigin: 'top left',
            boxShadow: '0 18px 44px -18px rgba(20, 23, 28, 0.16), 0 0 0 1px rgba(20, 23, 28, 0.06)',
          }}
        >
          <header className="student-paper-header">
            <span aria-hidden="true" />
            <h1>ประวัติส่วนตัว</h1>
            <div className="student-paper-photo">
              {p.photoUrl ? <img src={p.photoUrl} alt={text.photo} /> : <span>{text.noPhoto}</span>}
            </div>
          </header>
          {!hasAnyPreviewContent ? (
            <div
              style={{
                marginTop: 72,
                padding: '28px 20px',
                borderTop: '1px solid #E5E7EB',
                borderBottom: '1px solid #E5E7EB',
                textAlign: 'center',
                color: '#6B7280',
                fontSize: '12px',
                lineHeight: 1.6,
              }}
            >
              {text.previewEmptyHint}
            </div>
          ) : (
            <>
              <StudentPreviewSection title="ข้อมูลส่วนตัว" rows={personalRows} />
              <StudentPreviewSection title="ประวัติการศึกษา" rows={educationRows} />
              <StudentPreviewSection
                title="ประวัติการฝึกอบรมหรือการเข้าร่วมกิจกรรม"
                rows={activities.map((item) => ({
                  fields: [{ value: `${item.title || ''}${item.year ? ` (${item.year})` : ''}`.trim(), strong: true }],
                  detail: item.details,
                }))}
              />
              <StudentPreviewSection
                title="ทักษะและความสามารถพิเศษอื่น ๆ"
                rows={skills.map((item) => ({
                  fields: [{ value: item.name, strong: true }],
                  detail: item.evidence,
                }))}
              />
              <StudentPreviewReferences
                title={text.referencesSection}
                people={references}
                labels={text}
                major={e.major}
              />
            </>
          )}
        </div>
      </Box>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          mt: 1.5,
          textAlign: 'center',
          color: INK_MUTED,
          fontSize: '0.75rem',
        }}
      >
        {text.previewSubheading}
      </Typography>
    </Box>
  );

  return (
    <Box
      className="builder-shell student-builder"
      sx={{
        backgroundColor: '#FFFFFF',
      }}
    >
      <Box
        component="header"
        className="builder-topbar student-topbar"
        sx={{
          minHeight: '56px !important',
          height: { sm: 56 },
          py: '6px !important',
          px: { xs: '12px !important', sm: '20px !important' },
          backgroundColor: '#FFFFFF !important',
          borderBottom: `1px solid ${HAIRLINE}`,
          boxShadow: 'none !important',
          backdropFilter: 'none !important',
        }}
      >
        <Box className="builder-brand-group" sx={{ minWidth: 0, gap: 1.25 }}>
          <IconButton
            className="builder-back-button"
            onClick={onBack}
            aria-label={text.backHome}
            sx={{
              width: 36,
              height: 36,
              minWidth: 36,
              borderRadius: '8px',
              border: `1px solid ${HAIRLINE}`,
              backgroundColor: '#FFFFFF',
              color: INK_SECONDARY,
              '&:hover': { backgroundColor: SURFACE_SUBTLE, color: INK, borderColor: INPUT_BORDER },
              '@media (max-width: 720px)': { width: 44, height: 44, minWidth: 44, minHeight: 44 },
            }}
          >
            <ChevronLeft fontSize="small" />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Typography
              component="span"
              className="builder-document-name"
              sx={{
                m: 0,
                fontSize: '0.94rem !important',
                fontWeight: '700 !important',
                color: `${INK} !important`,
                letterSpacing: '-0.015em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {text.title}
            </Typography>
            <Box
              component="span"
              className="student-saved"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                alignItems: 'center',
                gap: 0.75,
                color: INK_MUTED,
                fontSize: '0.78rem',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: PINE,
                  flexShrink: 0,
                }}
              />
              {text.saved}
            </Box>
          </Box>
        </Box>

        <Box className="builder-top-actions" sx={{ gap: 0.75, flexShrink: 0 }}>
          <Button
            type="button"
            size="small"
            startIcon={previewOpen ? <VisibilityOff sx={{ fontSize: 16 }} /> : <Visibility sx={{ fontSize: 16 }} />}
            onClick={() => setPreviewOpen((open) => !open)}
            sx={{
              display: 'none',
              '@media (max-width: 1199px)': {
                display: 'inline-flex',
              },
              minHeight: 38,
              px: 1.25,
              borderRadius: '8px',
              border: '1px solid',
              borderColor: previewOpen ? PINE_BORDER : HAIRLINE,
              backgroundColor: previewOpen ? PINE_TINT : '#FFFFFF',
              color: previewOpen ? PINE : INK,
              fontSize: '0.8rem',
              fontWeight: 600,
              textTransform: 'none',
              whiteSpace: 'nowrap',
              '&:hover': { borderColor: PINE, backgroundColor: PINE_TINT, color: PINE },
              '@media (max-width: 720px)': { minHeight: 44, px: 1.25 },
            }}
          >
            {previewOpen ? text.closePreview : text.preview}
          </Button>
          <Button
            className="language-switcher builder-language-switcher student-language-action"
            startIcon={<Translate sx={{ fontSize: 16, color: PINE }} aria-hidden="true" />}
            onClick={() => setLanguage(language === 'th' ? 'en' : 'th')}
            aria-label={
              language === 'th'
                ? 'เมนู: เปลี่ยนภาษาเมนูเป็น English'
                : 'Menu: Switch interface language to Thai'
            }
            sx={{
              minHeight: 38,
              px: '12px !important',
              borderRadius: '8px !important',
              border: `1px solid ${HAIRLINE} !important`,
              backgroundColor: '#FFFFFF !important',
              color: `${INK} !important`,
              fontSize: '0.8rem !important',
              fontWeight: '600 !important',
              textTransform: 'none',
              whiteSpace: 'nowrap',
              '&:hover': {
                borderColor: `${PINE} !important`,
                backgroundColor: `${PINE_TINT} !important`,
                color: `${PINE} !important`,
              },
              '@media (max-width: 720px)': { minHeight: '44px !important', px: '10px !important' },
            }}
          >
            {language === 'th' ? 'เมนู: TH' : 'Menu: EN'}
          </Button>
          <IconButton
            aria-label={text.actions}
            aria-haspopup="menu"
            aria-expanded={Boolean(overflowAnchor)}
            onClick={(event) => setOverflowAnchor(event.currentTarget)}
            sx={{
              width: 38,
              height: 38,
              minWidth: 38,
              borderRadius: '8px',
              color: INK_SECONDARY,
              '&:hover': { backgroundColor: SURFACE_SUBTLE, color: INK },
              '@media (max-width: 720px)': { width: 44, height: 44, minWidth: 44, minHeight: 44 },
            }}
          >
            <MoreVert fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Menu
        anchorEl={overflowAnchor}
        open={Boolean(overflowAnchor)}
        onClose={() => setOverflowAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              minWidth: 180,
              borderRadius: '10px',
              border: `1px solid ${HAIRLINE}`,
              boxShadow: '0 10px 28px -12px rgba(20, 23, 28, 0.16)',
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setOverflowAnchor(null);
            setResetDialogOpen(true);
          }}
          sx={{ minHeight: 44, color: DANGER_INK, fontSize: '0.86rem', fontWeight: 600 }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: DANGER_INK }}>
            <RestartAlt fontSize="small" />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: '0.86rem', fontWeight: 600 }}>
            {text.reset}
          </ListItemText>
        </MenuItem>
      </Menu>

      <Box
        component="nav"
        aria-label={text.stepNavAria}
        className="mobile-step-bar"
        sx={{
          display: 'none',
          '@media (min-width: 721px)': {
            display: 'none !important',
          },
          '@media (max-width: 720px)': {
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 1,
            overflowX: 'auto',
            borderBottom: `1px solid ${HAIRLINE}`,
            backgroundColor: SURFACE_SUBTLE,
            WebkitOverflowScrolling: 'touch',
          },
        }}
      >
        {steps.map((label, index) => {
          const isActive = step === index;
          const isCompleted = stepCompletion[index];
          return (
            <Box
              component="button"
              type="button"
              key={label}
              onClick={() => setStep(index)}
              aria-current={isActive ? 'step' : undefined}
              className={`mobile-step-pill ${isActive ? 'active' : ''} ${isCompleted ? 'done' : ''}`}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                flexShrink: 0,
                minHeight: 44,
                px: 1.5,
                borderRadius: '999px',
                border: '1px solid',
                borderColor: isActive ? PINE : isCompleted ? PINE_BORDER : HAIRLINE,
                backgroundColor: isActive ? PINE : isCompleted ? PINE_TINT : '#FFFFFF',
                color: isActive ? '#FFFFFF' : isCompleted ? PINE : INK_SECONDARY,
                fontSize: '0.8rem',
                fontWeight: isActive ? 700 : 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                '&:focus-visible': {
                  outline: `2px solid ${PINE}`,
                  outlineOffset: '2px',
                },
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  display: 'inline-grid',
                  placeItems: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  backgroundColor: isActive
                    ? 'rgba(255,255,255,0.2)'
                    : isCompleted
                      ? '#FFFFFF'
                      : '#F1F2F4',
                  color: isActive ? '#FFFFFF' : isCompleted ? PINE : INK_MUTED,
                }}
              >
                {isCompleted && !isActive ? <Check sx={{ fontSize: 13 }} /> : index + 1}
              </Box>
              <span>{label}</span>
            </Box>
          );
        })}
      </Box>

      <Box
        className="student-layout"
        sx={{
          display: 'grid',
          gridTemplateColumns: '216px minmax(460px, 1.15fr) minmax(380px, 0.95fr)',
          height: 'calc(100vh - 56px)',
          minHeight: 0,
          '@media (max-width: 1199px)': {
            gridTemplateColumns: '216px minmax(0, 1fr)',
            height: 'calc(100vh - 56px)',
          },
          '@media (max-width: 720px)': {
            display: 'block',
            height: 'auto',
            minHeight: 'calc(100vh - 112px)',
          },
        }}
      >
        <Box
          component="aside"
          className="student-rail"
          aria-label={text.stepNavAria}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            p: '20px 14px',
            backgroundColor: `${SURFACE_SUBTLE} !important`,
            borderRight: `1px solid ${HAIRLINE}`,
            overflowY: 'auto',
            '@media (max-width: 720px)': { display: 'none' },
          }}
        >
          <Box sx={{ px: 0.75, mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography
                component="span"
                sx={{
                  color: INK_MUTED,
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {step + 1} / {steps.length}
              </Typography>
            </Box>
            <LinearProgress
              className="builder-progress"
              variant="determinate"
              value={progressPercent}
              sx={{
                height: '3px !important',
                borderRadius: 99,
                backgroundColor: `${HAIRLINE} !important`,
                '& .MuiLinearProgress-bar': {
                  borderRadius: 99,
                  backgroundColor: `${PINE} !important`,
                },
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {steps.map((label, index) => {
              const isActive = step === index;
              const isCompleted = stepCompletion[index];
              return (
                <Box
                  component="button"
                  type="button"
                  key={label}
                  onClick={() => setStep(index)}
                  className={isActive ? 'active' : isCompleted ? 'done' : ''}
                  aria-current={isActive ? 'step' : undefined}
                  sx={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    minHeight: 40,
                    px: 1.25,
                    py: 0.75,
                    border: 0,
                    borderLeft: 'none !important',
                    borderRadius: '8px !important',
                    boxShadow: 'none !important',
                    backgroundColor: isActive ? `${PINE_TINT} !important` : 'transparent !important',
                    color: isActive ? `${PINE} !important` : isCompleted ? `${INK} !important` : `${INK_SECONDARY} !important`,
                    fontSize: '0.84rem',
                    fontWeight: isActive ? 700 : 500,
                    textAlign: 'left',
                    whiteSpace: 'nowrap',
                    wordBreak: 'keep-all',
                    cursor: 'pointer',
                    transition: 'background-color 140ms ease, color 140ms ease',
                    '&:hover': {
                      backgroundColor: isActive ? `${PINE_TINT} !important` : '#ECEFF2 !important',
                      color: isActive ? `${PINE} !important` : `${INK} !important`,
                    },
                    '&:focus-visible': {
                      outline: `2px solid ${PINE}`,
                      outlineOffset: '-2px',
                    },
                  }}
                >
                  <Box
                    component="i"
                    sx={{
                      width: '22px !important',
                      height: '22px !important',
                      flex: '0 0 22px !important',
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: '50%',
                      fontStyle: 'normal',
                      fontSize: '0.72rem !important',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      border: '1px solid',
                      borderColor: isActive
                        ? `${PINE} !important`
                        : isCompleted
                          ? `${PINE_BORDER} !important`
                          : `${INPUT_BORDER} !important`,
                      backgroundColor: isActive
                        ? `${PINE} !important`
                        : isCompleted
                          ? `${PINE_TINT} !important`
                          : '#FFFFFF !important',
                      color: isActive
                        ? '#FFFFFF !important'
                        : isCompleted
                          ? `${PINE} !important`
                          : `${INK_MUTED} !important`,
                    }}
                  >
                    {isCompleted && !isActive ? <Check sx={{ fontSize: 13 }} /> : index + 1}
                  </Box>
                  <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {label}
                  </Box>
                </Box>
              );
            })}
          </Box>

          <Typography
            component="p"
            sx={{
              mt: 'auto',
              pt: 2,
              px: 0.75,
              borderTop: `1px solid ${HAIRLINE}`,
              color: INK_MUTED,
              fontSize: '0.74rem !important',
              lineHeight: 1.5,
            }}
          >
            {text.privacy}
          </Typography>
        </Box>

        <Box
          component="main"
          className="student-editor"
          ref={editorRef}
          sx={{
            minWidth: 0,
            minHeight: 0,
            overflowY: 'auto',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Box className="student-editor-heading">
            <Typography
              component="h1"
              sx={{
                m: '0 !important',
                color: `${INK} !important`,
                fontSize: 'clamp(1.32rem, 1.85vw, 1.62rem) !important',
                fontWeight: 700,
                letterSpacing: '-0.025em',
                lineHeight: 1.24,
              }}
            >
              {text.stepHeadings[step]}
            </Typography>
            <Typography
              component="p"
              sx={{
                m: '6px 0 0 !important',
                color: `${INK_MUTED} !important`,
                fontSize: '0.875rem !important',
                lineHeight: 1.5,
              }}
            >
              {text.stepSubtitles[step]}
            </Typography>
          </Box>

          <Box className="student-form-card">
            <Box sx={{ pb: 3.5 }}>
              {formStep}
            </Box>

            <Box
              className="student-navigation"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                mt: 'auto',
                borderTop: `1px solid ${HAIRLINE}`,
              }}
            >
              <Button
                variant="outlined"
                disabled={step === 0}
                onClick={() => setStep((value) => Math.max(0, value - 1))}
                sx={{
                  minWidth: 96,
                  minHeight: 40,
                  borderRadius: '10px',
                  borderColor: INPUT_BORDER,
                  color: INK_SECONDARY,
                  backgroundColor: '#FFFFFF',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { borderColor: INK_MUTED, backgroundColor: SURFACE_SUBTLE, color: INK },
                  '@media (max-width: 720px)': { minHeight: 44 },
                }}
              >
                {text.back}
              </Button>
              {step < steps.length - 1 && (
                <Button
                  variant="contained"
                  endIcon={<ArrowForward fontSize="small" />}
                  onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))}
                  sx={{
                    minWidth: 112,
                    minHeight: 40,
                    px: 2.5,
                    borderRadius: '10px',
                    backgroundColor: `${PINE} !important`,
                    color: '#FFFFFF !important',
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': { backgroundColor: `${PINE_HOVER} !important`, boxShadow: 'none' },
                    '@media (max-width: 720px)': { minHeight: 44 },
                  }}
                >
                  {text.next}
                </Button>
              )}
            </Box>
          </Box>
        </Box>

        <Box
          component="aside"
          className={`student-preview ${previewOpen ? 'open' : ''}`}
          sx={{
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.75,
            p: '16px 20px !important',
            borderLeft: `1px solid ${HAIRLINE}`,
            backgroundColor: `${DESK_PREVIEW} !important`,
            overflow: 'hidden',
            '@media (max-width: 1199px)': {
              display: previewOpen ? 'flex !important' : 'none !important',
              position: 'fixed',
              inset: '56px 0 0 !important',
              zIndex: 100,
              borderLeft: 'none',
              p: '14px !important',
            },
          }}
        >
          <Box
            className="student-preview-head"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              flexShrink: 0,
            }}
          >
            <Typography
              component="span"
              sx={{
                color: INK_SECONDARY,
                fontSize: '0.8rem',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '0 !important',
                textTransform: 'none !important',
              }}
            >
              {text.previewPageLabel}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
              <ToggleButtonGroup
                size="small"
                exclusive
                value={zoomMode}
                onChange={(_, next) => { if (next) setZoomMode(next); }}
                aria-label={text.zoomControlsAria}
                sx={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  border: `1px solid ${HAIRLINE}`,
                  '& .MuiToggleButton-root': {
                    border: 0,
                    minHeight: 34,
                    px: 1.25,
                    color: INK_SECONDARY,
                    textTransform: 'none',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    borderRadius: '7px !important',
                    '&.Mui-selected': {
                      backgroundColor: PINE_TINT,
                      color: PINE,
                      '&:hover': { backgroundColor: PINE_TINT },
                    },
                  },
                }}
              >
                <ToggleButton value="fit" aria-label={text.zoomFit}>
                  <FitScreen sx={{ fontSize: 15, mr: 0.5 }} />
                  {text.zoomFit}
                </ToggleButton>
                <ToggleButton value="actual" aria-label={text.zoomActual}>
                  <ZoomIn sx={{ fontSize: 15, mr: 0.5 }} />
                  {text.zoomActual}
                </ToggleButton>
              </ToggleButtonGroup>
              <IconButton
                onClick={() => setPreviewOpen(false)}
                aria-label={text.closePreview}
                sx={{
                  display: 'none',
                  '@media (max-width: 1199px)': { display: 'inline-flex !important' },
                  minWidth: 40,
                  minHeight: 40,
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${HAIRLINE}`,
                  color: INK_SECONDARY,
                  '&:hover': { color: INK, backgroundColor: SURFACE_SUBTLE },
                  '@media (max-width: 720px)': { minWidth: 44, minHeight: 44 },
                }}
              >
                <Close fontSize="small" />
              </IconButton>
            </Box>
          </Box>
          {preview}
        </Box>
      </Box>

      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        aria-labelledby="student-reset-dialog-title"
        aria-describedby="student-reset-dialog-description"
        slotProps={{
          paper: {
            sx: {
              borderRadius: '12px',
              border: `1px solid ${HAIRLINE}`,
              boxShadow: '0 20px 44px -16px rgba(20, 23, 28, 0.22)',
            },
          },
        }}
      >
        <DialogTitle id="student-reset-dialog-title" sx={{ fontWeight: 700, color: INK }}>
          {text.confirmResetTitle}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="student-reset-dialog-description" sx={{ color: INK_SECONDARY }}>
            {text.confirmReset}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setResetDialogOpen(false)}
            sx={{ minHeight: 42, borderRadius: '8px', color: INK_SECONDARY, fontWeight: 600 }}
          >
            {text.cancel}
          </Button>
          <Button
            onClick={handleConfirmReset}
            color="error"
            variant="contained"
            autoFocus
            sx={{
              minHeight: 42,
              px: 2,
              borderRadius: '8px',
              backgroundColor: DANGER_INK,
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { backgroundColor: '#912018', boxShadow: 'none' },
            }}
          >
            {text.confirmResetAction}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={closeToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={closeToast} severity={snackbar.severity} variant="filled" sx={{ width: '100%', borderRadius: '10px' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function StudentPreviewSection({ title, rows }) {
  const visible = rows
    .map((row) => (Array.isArray(row) ? { fields: row } : row))
    .filter((row) => row.fields.some((field) => field.value) || Boolean(row.detail));
  if (!visible.length) return null;
  return (
    <section className="student-paper-section">
      <h2>{title}</h2>
      {visible.map((row, index) => (
        <div className="student-paper-row" key={`${title}-${index}`}>
          <span className="student-paper-number">{index + 1}.</span>
          <div className="student-paper-row-content">
            {row.fields
              .filter((field) => field.value)
              .map((field, fieldIndex) => (
                <span
                  className={`student-paper-field ${field.wide ? 'wide' : ''} ${field.long ? 'long' : ''}`}
                  key={`${field.label || 'value'}-${fieldIndex}`}
                >
                  {field.label && <strong>{field.label} </strong>}
                  {field.strong ? <strong>{field.value}</strong> : field.value}
                </span>
              ))}
          </div>
          {row.detail && <p className="student-paper-detail">{row.detail}</p>}
        </div>
      ))}
    </section>
  );
}

function StudentPreviewReferences({ title, people, labels, major }) {
  if (!people.length) return null;
  return (
    <section className="student-paper-section">
      <h2>{title}</h2>
      <div className="student-paper-references">
        {people.map((person, index) => (
          <div key={person.id || index}>
            <strong>
              {index + 1}. {labels[person.id] || labels.referenceName}
            </strong>
            <p>
              <b>{labels.referenceName} </b>
              {person.name}
            </p>
            <p>
              <b>{labels.relationship} </b>
              {person.relationship}
            </p>
            {person.id === 'advisor' && (
              <p>
                <b>{labels.major} </b>
                {major}
              </p>
            )}
            <p>
              <b>{labels.referencePhone} </b>
              {person.phone}
            </p>
            <p>
              <b>{labels.referenceAddress} </b>
              {person.address}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
