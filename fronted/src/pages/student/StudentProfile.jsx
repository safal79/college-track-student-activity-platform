import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Calendar,
  Edit3,
  Save,
  X,
  Camera,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const PROFILE_KEY = "collegeTrackProfile";
const USER_KEY = "collegeTrackUser";

const defaultProfile = {
  fullName: "",
  email: "",
  phone: "",
  studentId: "",
  department: "",
  course: "",
  semester: "",
  college: "",
  enrollmentYear: "",
  dateOfBirth: "",
  address: "",
  bio: "",
  profileImage: "",
};

const localOnlyFields = ["dateOfBirth", "bio", "profileImage"];

const normalizeProfile = (user = {}, localProfile = {}) => ({
  ...defaultProfile,
  ...localProfile,
  fullName: user.name || localProfile.fullName || "",
  email: user.email || localProfile.email || "",
  phone: user.phone || localProfile.phone || "",
  studentId: user.studentId || localProfile.studentId || "",
  department: user.department || localProfile.department || "",
  course: user.course || localProfile.course || "",
  semester: user.semester?.toString() || localProfile.semester || "",
  college: user.college || localProfile.college || "",
  enrollmentYear:
    user.enrollmentYear?.toString() || localProfile.enrollmentYear || "",
  address: user.address || localProfile.address || "",
});

export default function StudentProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(defaultProfile);
  const [formData, setFormData] = useState(defaultProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const localProfile = JSON.parse(
          localStorage.getItem(PROFILE_KEY) || "{}"
        );

        const response = await api.get("/students/profile");
        const user = response.data.user || {};

        const mergedProfile = normalizeProfile(user, localProfile);

        setProfile(mergedProfile);
        setFormData(mergedProfile);

        // Keep cached user details synchronized for other app pages.
        const savedUser = JSON.parse(
          localStorage.getItem(USER_KEY) || "{}"
        );

        localStorage.setItem(
          USER_KEY,
          JSON.stringify({
            ...savedUser,
            name: user.name || savedUser.name || "",
            email: user.email || savedUser.email || "",
            department: user.department || "",
            semester: user.semester || "",
            studentId: user.studentId || "",
            course: user.course || "",
          })
        );
      } catch (error) {
        console.error("Could not load student profile:", error);

        try {
          const localProfile = JSON.parse(
            localStorage.getItem(PROFILE_KEY) || "{}"
          );
          const savedUser = JSON.parse(
            localStorage.getItem(USER_KEY) || "{}"
          );

          const fallbackProfile = normalizeProfile(savedUser, localProfile);
          setProfile(fallbackProfile);
          setFormData(fallbackProfile);
          setMessage(
            error.response?.data?.message ||
              "Could not load profile from the server. Showing saved local data."
          );
          setMessageType("error");
        } catch (localError) {
          console.error("Could not load cached profile:", localError);
          setMessage("Could not load your profile.");
          setMessageType("error");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      setMessageType("error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Image must be smaller than 2 MB.");
      setMessageType("error");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((previous) => ({
        ...previous,
        profileImage: reader.result,
      }));
      setMessage("");
    };

    reader.onerror = () => {
      setMessage("Could not read the selected image.");
      setMessageType("error");
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    const payload = {
      name: formData.fullName.trim(),
      phone: formData.phone.trim(),
      studentId: formData.studentId.trim(),
      department: formData.department.trim(),
      course: formData.course.trim(),
      semester: formData.semester,
      college: formData.college.trim(),
      enrollmentYear: formData.enrollmentYear,
      address: formData.address.trim(),
    };

    try {
      const response = await api.put("/students/profile", payload);
      const updatedUser = response.data.user || {};

      const localProfile = {
        ...formData,
        fullName: updatedUser.name || formData.fullName,
        email: updatedUser.email || formData.email,
      };

      // Save fields not currently supported by the backend schema.
      const localOnlyProfile = {};
      for (const field of localOnlyFields) {
        localOnlyProfile[field] = localProfile[field] || "";
      }

      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          ...localOnlyProfile,
          fullName: localProfile.fullName,
          email: localProfile.email,
        })
      );

      const savedUser = JSON.parse(
        localStorage.getItem(USER_KEY) || "{}"
      );

      localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          ...savedUser,
          name: updatedUser.name || localProfile.fullName,
          email: updatedUser.email || localProfile.email,
          department: updatedUser.department || localProfile.department,
          semester: updatedUser.semester || localProfile.semester,
          studentId: updatedUser.studentId || localProfile.studentId,
          course: updatedUser.course || localProfile.course,
        })
      );

      const savedProfile = normalizeProfile(updatedUser, localProfile);
      setProfile(savedProfile);
      setFormData(savedProfile);
      setIsEditing(false);
      setMessage("Profile saved successfully.");
      setMessageType("success");
    } catch (error) {
      console.error("Could not save student profile:", error);

      setMessage(
        error.response?.data?.message ||
          "Could not save profile. Please check your connection and try again."
      );
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
    setMessage("");
  };

  const initials =
    profile.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "ST";

  const fields = [
    {
      name: "fullName",
      label: "Full Name",
      icon: User,
      required: true,
    },
    {
      name: "email",
      label: "Email Address",
      icon: Mail,
      type: "email",
      required: true,
      disabled: true,
    },
    {
      name: "phone",
      label: "Phone Number",
      icon: Phone,
    },
    {
      name: "studentId",
      label: "Student ID",
      icon: GraduationCap,
    },
    {
      name: "department",
      label: "Department",
      icon: GraduationCap,
      required: true,
    },
    {
      name: "course",
      label: "Course / Program",
      icon: GraduationCap,
    },
    {
      name: "semester",
      label: "Current Semester",
      icon: Calendar,
      type: "number",
      min: 1,
      max: 8,
    },
    {
      name: "college",
      label: "College",
      icon: GraduationCap,
    },
    {
      name: "enrollmentYear",
      label: "Enrollment Year",
      icon: Calendar,
      type: "number",
      min: 1900,
      max: new Date().getFullYear() + 10,
    },
    {
      name: "dateOfBirth",
      label: "Date of Birth",
      icon: Calendar,
      type: "date",
      localOnly: true,
    },
    {
      name: "address",
      label: "Address",
      icon: MapPin,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-slate-500">
            View and manage your personal and academic information.
          </p>
        </div>

        {message && (
          <div
            role="status"
            className={`mb-5 rounded-xl px-4 py-3 text-sm ${
              messageType === "success"
                ? "bg-green-50 text-green-700"
                : messageType === "error"
                ? "bg-red-50 text-red-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-white sm:px-8">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="relative">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt="Student profile"
                    className="h-24 w-24 rounded-full border-4 border-white/30 object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/30 bg-white/20 text-2xl font-bold">
                    {initials}
                  </div>
                )}

                {isEditing && (
                  <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-white p-2 text-blue-600 shadow">
                    <Camera size={16} />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                  </label>
                )}
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold">
                  {profile.fullName || "Student Name"}
                </h2>
                <p className="mt-1 text-blue-100">
                  {profile.course || "Student"}{" "}
                  {profile.semester ? `• Semester ${profile.semester}` : ""}
                </p>
                <p className="mt-1 text-sm text-blue-100">
                  {profile.email || "Add your email address"}
                </p>
              </div>

              <div className="sm:ml-auto">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(profile);
                      setIsEditing(true);
                      setMessage("");
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                  >
                    <Edit3 size={16} />
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      form="student-profile-form"
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
                    >
                      <Save size={16} />
                      {isSaving ? "Saving..." : "Save"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <form
            id="student-profile-form"
            onSubmit={handleSave}
            className="p-6 sm:p-8"
          >
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900">
                Personal & Academic Information
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Keep your profile information up to date.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {fields.map((field) => {
                const Icon = field.icon;

                return (
                  <div key={field.name}>
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      {field.label}
                    </label>

                    <div className="relative">
                      <Icon
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type || "text"}
                        min={field.min}
                        max={field.max}
                        value={formData[field.name] || ""}
                        onChange={handleChange}
                        required={field.required}
                        disabled={
                          !isEditing ||
                          field.disabled ||
                          (field.localOnly && !isEditing)
                        }
                        className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none transition ${
                          isEditing && !field.disabled
                            ? "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            : "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5">
              <label
                htmlFor="bio"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                About Me
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                value={formData.bio || ""}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="Write a short introduction about yourself..."
                className={`w-full resize-y rounded-xl border p-4 text-sm outline-none transition ${
                  isEditing
                    ? "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
              />
            </div>

            {isEditing && (
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={16} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}