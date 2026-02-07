import React, { useEffect, useState } from 'react';
import mlModelService from '../../services/mlModel';
import './HeartVisualization.css';

// Arrow Icon Component - Solid Triangular Arrow
function ArrowIcon({ color, direction, delay }) {
    // Create a filled triangle pointing up or down
    const points = direction === 'down'
        ? "12,20 4,8 20,8"  // Down-pointing triangle
        : "12,4 4,16 20,16"; // Up-pointing triangle

    return (
        <svg width="60" height="60" viewBox="0 0 24 24" style={{ animationDelay: delay }}>
            <polygon
                points={points}
                fill={color}
                opacity="0.95"
            />
        </svg>
    );
}

export default function HeartVisualization({ parameters, riskData }) {
    const [animationClass, setAnimationClass] = useState('');
    const [arrowClass, setArrowClass] = useState('');
    const [gradientStyle, setGradientStyle] = useState({});

    useEffect(() => {
        if (!riskData) return;

        const riskLevel = riskData.risk_level || mlModelService.getRiskLevel(riskData.risk_score);

        // Determine animation classes and arrow direction
        switch (riskLevel) {
            case 'low':
                setAnimationClass('heart-glow-low');
                setArrowClass('arrow-down'); // Green arrows moving down
                setGradientStyle({
                    background: mlModelService.getRiskGradient('low'),
                    opacity: 0.3,
                });
                break;
            case 'moderate':
                setAnimationClass('heart-glow-moderate');
                // For moderate, direction depends on trend (we'll default to up for now)
                setArrowClass('arrow-up'); // Orange arrows pointing up
                setGradientStyle({
                    background: mlModelService.getRiskGradient('moderate'),
                    opacity: 0.3,
                });
                break;
            case 'high':
                setAnimationClass('heart-glow-high');
                setArrowClass('arrow-up'); // Red arrows pointing up
                setGradientStyle({
                    background: mlModelService.getRiskGradient('high'),
                    opacity: 0.4,
                });
                break;
            default:
                setAnimationClass('');
                setArrowClass('');
                setGradientStyle({});
        }
    }, [riskData]);

    const getRiskText = () => {
        if (!riskData) return { text: '--', color: 'var(--text-secondary)' };

        const level = riskData.risk_level || mlModelService.getRiskLevel(riskData.risk_score);
        const score = Math.round(riskData.risk_score);

        return {
            text: `${score}%`,
            level: level.toUpperCase(),
            color: mlModelService.getRiskColor(level),
        };
    };

    const riskInfo = getRiskText();

    return (
        <div className="heart-visualization-container">
            <div className="heart-wrapper">
                {/* Risk Gradient Overlay */}
                <div
                    className="risk-overlay risk-transition"
                    style={gradientStyle}
                />

                {/* Heart Image */}
                <img
                    src="/heart-v3.png"
                    alt="Heart"
                    className={`heart-image ${animationClass} risk-transition`}
                />

                {/* 3 Large Arrows - Stacked Vertically */}
                <div className={`risk-arrows ${arrowClass}`}>
                    {riskData && (
                        <>
                            {riskInfo.level === 'LOW' && (
                                <>
                                    <ArrowIcon color="var(--color-risk-low-start)" direction="down" delay="0s" />
                                    <ArrowIcon color="var(--color-risk-low-start)" direction="down" delay="0.2s" />
                                    <ArrowIcon color="var(--color-risk-low-start)" direction="down" delay="0.4s" />
                                </>
                            )}
                            {riskInfo.level === 'MODERATE' && (
                                <>
                                    <ArrowIcon color="var(--color-risk-moderate-start)" direction="up" delay="0s" />
                                    <ArrowIcon color="var(--color-risk-moderate-start)" direction="up" delay="0.2s" />
                                    <ArrowIcon color="var(--color-risk-moderate-start)" direction="up" delay="0.4s" />
                                </>
                            )}
                            {riskInfo.level === 'HIGH' && (
                                <>
                                    <ArrowIcon color="var(--color-risk-high-start)" direction="up" delay="0s" />
                                    <ArrowIcon color="var(--color-risk-high-start)" direction="up" delay="0.2s" />
                                    <ArrowIcon color="var(--color-risk-high-start)" direction="up" delay="0.4s" />
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Risk Score Display */}
            <div className="risk-display">
                <div className="risk-score" style={{ color: riskInfo.color }}>
                    {riskInfo.text}
                </div>
                {riskData && (
                    <div className="risk-label" style={{ color: riskInfo.color }}>
                        {riskInfo.level} RISK
                    </div>
                )}
                {parameters && (
                    <div className="heart-rate-display">
                        <span className="heart-icon">♥</span>
                        <span>{parameters.heart_rate} BPM</span>
                    </div>
                )}
            </div>

            {/* Timestamp */}
            {riskData && (
                <div className="last-updated">
                    Last updated: {new Date(riskData.timestamp).toLocaleTimeString()}
                </div>
            )}
        </div>
    );
}
