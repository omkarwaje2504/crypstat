"use client";

export async function showSuccess(title) {
  const { default: Swal } = await import("sweetalert2");
  return Swal.fire({
    icon: "success",
    title,
    timer: 2200,
    showConfirmButton: false,
    background: "#0e1424",
    color: "#e2e8f0",
    iconColor: "#34d399",
    customClass: { popup: "!rounded-3xl !border !border-white/10" },
  });
}
