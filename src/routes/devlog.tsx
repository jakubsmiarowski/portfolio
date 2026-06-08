import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/devlog')({
  component: DevlogLayout,
})

function DevlogLayout() {
  return <Outlet />
}
