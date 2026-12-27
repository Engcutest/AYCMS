import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, CardFooter, Divider } from '@fluentui/react-components';
import { ArrowRight20Regular, CalendarLtr20Regular, CheckmarkCircle20Regular, Location20Regular, PeopleCommunity20Regular, Sparkle20Regular } from '@fluentui/react-icons';
import { api, type ApiResult } from '../api';
import { StatusView } from '../components/StatusView';

type Overview = {
  name: string; location: string; year: string; status: string; description: string; dates: string; registrationDeadline: string;
  forum: { name: string; location: string; year: string; status: string };
};

export function OverviewPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<ApiResult<Overview> | null>(null);
  const load = useCallback(async () => setResult(await api.getOverview() as ApiResult<Overview>), []);
  useEffect(() => { void load(); }, [load]);
  const go = (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(to);
  };

  return (
    <div className="overview-page">
      <section className="hero content-width">
        <div className="hero-copy">
          <Badge appearance="tint" color="informative" icon={<Sparkle20Regular />}>Registration is open</Badge>
          <p className="eyebrow">International Assembly of Youth Leaders</p>
          <h1>Young people.<br /><span>Lasting change.</span></h1>
          <p className="hero-intro">Join African youth changemakers in Kenya for four days of leadership, practical action and meaningful community partnership.</p>
          <div className="hero-buttons">
            <Button as="a" href="/register" onClick={go('/register')} appearance="primary" size="large" icon={<ArrowRight20Regular />} iconPosition="after">Start your registration</Button>
            <a className="text-link" href="#summit-details">Explore the summit <span>↓</span></a>
          </div>
          <div className="hero-proof"><span className="proof-icon"><PeopleCommunity20Regular /></span><span><strong>Fully and partially funded.</strong><br />Plus confirmed self-funded places.</span></div>
        </div>
        <div className="hero-art" aria-label="Summit highlights">
          <div className="art-glow" />
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-star star-one">✳</div><div className="art-star star-two">✦</div>
          <div className="art-card art-top"><span className="art-icon"><PeopleCommunity20Regular /></span><span>Ideas into<br /><b>impact</b></span></div>
          <div className="art-center"><div className="art-center-inner">AY<br /><span>2027</span></div></div>
          <div className="art-card art-bottom"><span className="mini-avatars"><i>A</i><i>Y</i><i>+</i></span><span>Meet your<br /><b>next community</b></span></div>
          <div className="art-location"><Location20Regular /> Kenya</div>
        </div>
      </section>

      <section className="quick-facts content-width" id="summit-details">
        <div className="fact"><span className="fact-icon"><CalendarLtr20Regular /></span><div><small>When</small><strong>April 26–30, 2027</strong></div></div>
        <div className="fact"><span className="fact-icon"><Location20Regular /></span><div><small>Where</small><strong>Kenya</strong></div></div>
        <div className="fact"><span className="fact-icon"><CheckmarkCircle20Regular /></span><div><small>Fully funded deadline</small><strong>February 15, 2027</strong></div></div>
        <div className="fact"><span className="fact-icon"><PeopleCommunity20Regular /></span><div><small>Who it's for</small><strong>Ages 18–45</strong></div></div>
      </section>

      <section className="section-block content-width">
        <div className="section-heading">
          <div><p className="eyebrow">Your next chapter</p><h2>More than a summit.</h2></div>
          <p>Come for the conversations. Leave with the people, confidence and practical tools to make ideas real.</p>
        </div>
        <div className="benefit-grid">
          <Card className="benefit-card"><span className="benefit-number">01</span><h3>Build leadership skills</h3><p>Take part in practical training and interactive workshops led by experienced trainers.</p></Card>
          <Card className="benefit-card"><span className="benefit-number">02</span><h3>Turn ideas into action</h3><p>Build practical skills and partnerships for sustainable community change.</p></Card>
          <Card className="benefit-card"><span className="benefit-number">03</span><h3>Take it home</h3><p>Leave with new partnerships and a plan to create change where you live.</p></Card>
        </div>
      </section>

      <section className="summit-section content-width">
        <div className="section-heading plan-heading">
          <div><p className="eyebrow">Choose how to participate</p><h2>Funding and participation plans.</h2></div>
          <p>Compare the funded and self-funded routes, then choose the option that fits your plans.</p>
        </div>
        <StatusView result={result} onRetry={() => void load()}>{(data) => (
          <div className="summit-grid plan-grid">
            {[data, data.forum].map((summit, index) => {
              const isMain = index === 0;
              return (
                <Card className={`summit-card plan-card ${isMain ? 'plan-funded' : 'plan-self-funded'}`} key={summit.name}>
                  <div className="plan-card-heading">
                    <span className="plan-icon"><PeopleCommunity20Regular /></span>
                    <Badge appearance="tint" color={isMain ? 'brand' : 'informative'}>{summit.status}</Badge>
                  </div>
                  <p className="plan-kicker">{isMain ? 'Fully or partially funded' : 'Self-funded'}</p>
                  <h3>{summit.name}</h3>
                  <p className="plan-description">{isMain ? data.description : 'A confirmed place for direct participants paying the full participation fee.'}</p>
                  <div className="summit-card-details"><span><Location20Regular /> {summit.location}</span><span><CalendarLtr20Regular /> {summit.year}</span></div>
                  <div className="summit-plan-price"><span>Participation amount</span><strong>{isMain ? 'UGX 30,000' : 'UGX 1,400,000'}</strong></div>
                  <div className="plan-facts">
                    <div><small>Funding</small><strong>{isMain ? 'Fully or partially funded' : 'Self-funded'}</strong></div>
                    <div><small>Place</small><strong>{isMain ? 'Selection required' : 'Confirmed slot'}</strong></div>
                  </div>
                  <CardFooter><Button as="a" href="/register" onClick={go('/register')} appearance={isMain ? 'primary' : 'secondary'} icon={<ArrowRight20Regular />} iconPosition="after">Register your interest</Button></CardFooter>
                </Card>
              );
            })}
          </div>
        )}</StatusView>
      </section>

      <section className="steps-band">
        <div className="content-width steps-content">
          <div className="steps-title"><p className="eyebrow">Simple to get started</p><h2>Your seat is<br />three steps away.</h2><Button as="a" href="/register" onClick={go('/register')} appearance="primary" icon={<ArrowRight20Regular />} iconPosition="after">Create account</Button></div>
          <div className="step-list">
            <div className="step-item"><span>01</span><div><h3>Tell us about you</h3><p>Share a few details and what brings you here.</p></div></div>
            <Divider />
            <div className="step-item"><span>02</span><div><h3>Choose your plan</h3><p>Fully or partially funded requires selection; self-funded provides a confirmed slot.</p></div></div>
            <Divider />
            <div className="step-item"><span>03</span><div><h3>Prepare for Kenya</h3><p>Receive event updates and confirmation after your payment or selection is verified.</p></div></div>
          </div>
        </div>
      </section>
    </div>
  );
}
