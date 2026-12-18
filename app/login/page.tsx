import { Fragment, Suspense } from 'react'
import LoginForm from './login-form'
import LoginFormFallback from './login-form-fallback'

export default function Login() {
  return (
    <Fragment>
      <div className="flex flex-col text-center gap-4">
        <h1 className="text-4xl text-orange-600 font-bold">Spin Wallet</h1>
        <h4 className="text-2xl">Consulta tu saldo. Realiza transferencias.</h4>
      </div>
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </Fragment>
  )
}
