interface AvatarProps {
  name: string
  photo?: string | null
  size?: number
}

export default function Avatar({
  name,
  photo,
  size = 48,
}: AvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return (
    <div
      className="user-avatar"
      style={{
        width: size,
        height: size,
        minWidth: size,
        fontSize: size * 0.32,
      }}
    >
      {photo ? (
        <img src={photo} alt={`Foto de ${name}`} />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}