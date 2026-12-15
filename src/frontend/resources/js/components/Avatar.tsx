import { useEffect, useState } from 'react'
import api from '../api/client'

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
  const [imageUrl, setImageUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!photo || !photo.startsWith('/api/uploads/')) {
      return
    }

    const controller = new AbortController()

    const resource = {
      active: true,
      url: null as string | null,
    }

    api.get<Blob>(photo.slice(4), {
      responseType: 'blob',
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (!resource.active) return

        resource.url = URL.createObjectURL(data)

        setImageUrl(resource.url)
      })
      .catch(() => {
        if (resource.active) {
          setImageUrl(null)
        }
      })

    return () => {
      resource.active = false

      controller.abort()

      if (resource.url) {
        URL.revokeObjectURL(resource.url)
      }

      setImageUrl(null)
    }
  }, [photo])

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
      {imageUrl ? (
        <img src={imageUrl} alt={`Foto de ${name}`} />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}